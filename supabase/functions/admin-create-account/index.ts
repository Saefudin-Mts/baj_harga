
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  try {
    if (req.method !== 'POST') {
      return json({ error: 'Metode tidak diizinkan.' }, 405)
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return json({ error: 'Token autentikasi tidak ditemukan.' }, 401)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Client untuk memverifikasi identitas pemanggil.
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const {
      data: { user: caller },
      error: authError,
    } = await callerClient.auth.getUser()

    if (authError || !caller) {
      return json({ error: 'Sesi login tidak valid.' }, 401)
    }

    const { data: callerProfile, error: profileError } = await callerClient
      .from('profiles')
      .select('role, is_active')
      .eq('id', caller.id)
      .maybeSingle()

    if (profileError) {
      return json({
        error: `Gagal memverifikasi profil Admin: ${profileError.message}`,
      }, 500)
    }

    if (
      !callerProfile ||
      callerProfile.role !== 'admin' ||
      callerProfile.is_active !== true
    ) {
      return json({ error: 'Hanya Admin aktif yang boleh membuat akun.' }, 403)
    }

    // Client server-only untuk operasi Admin Auth.
    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const body = await req.json()
    const fullName = String(body.full_name ?? '').trim()
    const email = String(body.email ?? '').trim().toLowerCase()
    const role = String(body.role ?? 'sales').toLowerCase()

    if (!fullName || fullName.length < 2) {
      return json({ error: 'Nama minimal 2 karakter.' }, 400)
    }

    if (fullName.length > 100) {
      return json({ error: 'Nama maksimal 100 karakter.' }, 400)
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailPattern.test(email)) {
      return json({ error: 'Format email tidak valid.' }, 400)
    }

    if (!['admin', 'sales'].includes(role)) {
      return json({ error: 'Role hanya boleh Admin atau Sales.' }, 400)
    }

    if (email === String(caller.email ?? '').toLowerCase()) {
      return json({ error: 'Email akun Anda sendiri tidak dapat diundang ulang.' }, 400)
    }

    let existingUserId: string | null = null
    const perPage = 100
    let page = 1

    while (true) {
      const { data: usersPage, error: usersError } =
        await adminClient.auth.admin.listUsers({ page, perPage })

      if (usersError) {
        return json({
          error: `Gagal memeriksa akun Auth: ${usersError.message}`,
        }, 500)
      }

      const existingUser = usersPage.users.find(
        (authUser) => authUser.email?.toLowerCase() === email,
      )

      if (existingUser) {
        existingUserId = existingUser.id
        break
      }

      if (usersPage.users.length < perPage) break
      page += 1
    }

    let accountUserId = existingUserId
    let invitationSent = false

    if (existingUserId) {
      const { data: existingProfile, error: existingProfileError } =
        await adminClient
          .from('profiles')
          .select('id')
          .eq('id', existingUserId)
          .maybeSingle()

      if (existingProfileError) {
        return json({
          error: `Gagal memeriksa profil akun: ${existingProfileError.message}`,
        }, 500)
      }

      if (existingProfile) {
        return json({ error: 'Akun dengan email ini sudah terdaftar.' }, 409)
      }
    } else {
      const { data: inviteData, error: inviteError } =
        await adminClient.auth.admin.inviteUserByEmail(email, {
          data: {
            full_name: fullName,
          },
        })

      if (inviteError || !inviteData.user) {
        return json({
          error: inviteError?.message ?? 'Undangan gagal dikirim.',
        }, 400)
      }

      accountUserId = inviteData.user.id
      invitationSent = true
    }

    const { error: upsertError } = await adminClient
      .from('profiles')
      .upsert(
        {
          id: accountUserId,
          email,
          full_name: fullName,
          role,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      )

    if (upsertError) {
      return json({
        error: invitationSent
          ? 'Undangan terkirim, tetapi profil gagal diperbarui: ' +
            upsertError.message
          : 'Akun Auth sudah ada, tetapi profil gagal dipulihkan: ' +
            upsertError.message,
      }, 500)
    }

    return json({
      success: true,
      message: invitationSent
        ? `Undangan berhasil dikirim ke ${email}.`
        : `Profil akun ${email} berhasil dipulihkan. Undangan sebelumnya tidak dikirim ulang.`,
      account: {
        id: accountUserId,
        email,
        full_name: fullName,
        role,
      },
    })
  } catch (error) {
    return json({
      error: error instanceof Error ? error.message : 'Terjadi kesalahan.',
    }, 500)
  }
})

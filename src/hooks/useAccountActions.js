
import { supabase } from '../lib/supabase'

export function useAccountActions() {
  const createAccount = async ({ full_name, email, role }) => {
    const { data, error } = await supabase.functions.invoke(
      'admin-create-account',
      {
        body: {
          full_name,
          email,
          role,
        },
      },
    )

    if (error) {
      let message = error.message

      try {
        const details = await error.context?.json()
        if (details?.error) message = details.error
      } catch {
        // Gunakan pesan error bawaan jika response bukan JSON.
      }

      throw new Error(message)
    }

    if (data?.error) {
      throw new Error(data.error)
    }

    return data
  }

  const sendPasswordReset = async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}?recovery=1`,
  })

  if (error) throw error

  return true
}

  return {
    createAccount,
    sendPasswordReset,
  }
}

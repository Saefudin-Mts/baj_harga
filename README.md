# BAJ Pricelist

## Development

1. Install dependencies with `npm ci`.
2. Create `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run `npm run dev`.

The local Vite base path is `/baj-pricelist/`.

## Publish on GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds and publishes the app when changes are pushed to `main`.

1. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
2. In **Settings → Secrets and variables → Actions**, add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Push the changes to the `main` branch and wait for the **Deploy GitHub Pages** workflow to finish.
4. The project site will be available at `https://saefudin-mts.github.io/baj_harga/`.
5. In Supabase **Authentication → URL Configuration**, set the Site URL to that address and add it to the allowed redirect URLs.

The Supabase anon key is used by the browser app. Never put the service-role key in a `VITE_*` variable or in GitHub Pages. Deploy Edge Functions and apply database migrations to Supabase separately; the Pages workflow only publishes the frontend.

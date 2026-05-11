export const appName = import.meta.env.VITE_APP_NAME ?? 'Ship Aruba'

export function getSupabaseUrl() {
  const value = import.meta.env.VITE_SUPABASE_URL
  if (!value) {
    throw new Error('Missing required environment variable: VITE_SUPABASE_URL')
  }

  return value
}

export function getSupabaseKey() {
  const value =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY

  if (!value) {
    throw new Error(
      'Missing required environment variable: VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY',
    )
  }

  return value
}

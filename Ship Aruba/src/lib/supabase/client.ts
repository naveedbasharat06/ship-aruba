import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'
import { getSupabaseKey, getSupabaseUrl } from './env'

let supabaseClient: ReturnType<typeof createClient<Database>> | null = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient<Database>(getSupabaseUrl(), getSupabaseKey())
  }

  return supabaseClient
}

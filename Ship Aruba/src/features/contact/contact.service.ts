import { getSupabaseClient } from '../../lib/supabase/client'
import type { ContactMessage } from './contact.types'

export async function createContactMessage(payload: ContactMessage): Promise<void> {
  const supabase = getSupabaseClient()

  const { error } = await supabase.from('contact_messages').insert({
    full_name: payload.fullName.trim(),
    email: payload.email.trim(),
    company: payload.company.trim() || null,
    message: payload.message.trim(),
  })

  if (error) {
    throw error
  }
}

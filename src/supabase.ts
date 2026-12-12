import { createClient } from '@supabase/supabase-js'

// Both values are public by design (project address + publishable key).
// What protects the data is the row level security in supabase/migrations.
// Never put a secret key or the service_role key in this repo.
export const SUPABASE_URL = 'https://bmcykjzpnurrhrhjjehg.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_WP6nwGOTkj3CUDuM9jpnfw_nnYpZSBm'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ffup-auth' },
})

// A throw-away client for creating an employee account without logging the admin out.
export function signupClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, storageKey: 'ffup-signup' },
  })
}

export const IMAGE_BUCKET = 'product-images'

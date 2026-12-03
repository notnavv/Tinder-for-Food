import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * The one shared Supabase client. null until frontend/.env.local has
 * VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Code that needs it should
 * handle null (show a "not configured" message, or use mock mode).
 */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null

// demo mode was removed, clear the old flag so nobody gets stuck in it
try { sessionStorage.removeItem('tff-demo') } catch { /* storage disabled */ }

// local dev only: mock data when VITE_USE_MOCKS=true or there are no supabase keys
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true' || !supabase

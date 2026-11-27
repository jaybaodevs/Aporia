import { createClient } from '@supabase/supabase-js';

declare const __APORIA_SUPABASE_URL__: string;
declare const __APORIA_SUPABASE_PUBLISHABLE_KEY__: string;

export function createAdminClient() {
  if (!__APORIA_SUPABASE_URL__ || !__APORIA_SUPABASE_PUBLISHABLE_KEY__) return null;

  return createClient(__APORIA_SUPABASE_URL__, __APORIA_SUPABASE_PUBLISHABLE_KEY__, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });
}

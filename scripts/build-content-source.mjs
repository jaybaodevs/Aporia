export function resolveBuildContentSource(environment) {
  const requested = environment.APORIA_CONTENT_SOURCE;
  if (requested === 'static') return 'static';
  if (requested && requested !== 'supabase') {
    throw new Error('APORIA_CONTENT_SOURCE must be "supabase" or the explicit local mode "static".');
  }

  const url = environment.APORIA_SUPABASE_URL?.trim();
  const publishableKey = environment.APORIA_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !publishableKey && !requested) {
    throw new Error('Build content source must be explicitly configured as Supabase or static.');
  }
  if (!url || !publishableKey) {
    throw new Error('Supabase content builds require both APORIA_SUPABASE_URL and APORIA_SUPABASE_PUBLISHABLE_KEY.');
  }
  return 'supabase';
}

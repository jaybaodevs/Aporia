export const HOSTED_PROJECT_URL = 'https://jyiewaqbmlcflpblunph.supabase.co';

export function validateHostedImportSettings(url, publishableKey) {
  if (url !== HOSTED_PROJECT_URL) {
    throw new Error('Hosted import is restricted to the approved Aporia project.');
  }
  if (typeof publishableKey !== 'string' || !publishableKey.trim() || /service_role|secret/i.test(publishableKey)) {
    throw new Error('Set the Aporia publishable key; secret keys are not accepted.');
  }
  return { url, publishableKey: publishableKey.trim() };
}

import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

function parseEnvLines(output) {
  const values = new Map();
  try {
    const parsed = JSON.parse(output);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(parsed)) {
        if (/^[A-Z_]+$/.test(key) && typeof value === 'string') values.set(key, value);
      }
      return values;
    }
  } catch {
    // Older CLI versions emit dotenv lines; current versions can emit a JSON object.
  }
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z_]+)=(.*)$/);
    if (match) {
      const rawValue = match[2].trim();
      const quotedValue = rawValue.match(/^(['"])(.*)\1$/);
      values.set(match[1], quotedValue ? quotedValue[2] : rawValue);
    }
  }
  return values;
}

export function parseLocalSupabaseEnv(output, { includeServiceRoleKey = false } = {}) {
  const values = parseEnvLines(output);
  const url = values.get('API_URL');
  const publishableKey = values.get('PUBLISHABLE_KEY') ?? values.get('ANON_KEY');
  const serviceRoleKey = values.get('SERVICE_ROLE_KEY') ?? values.get('SECRET_KEY');
  if (!url?.startsWith('http://127.0.0.1:') || !publishableKey) {
    throw new Error('A local Supabase stack with a loopback URL and publishable key is required.');
  }
  if (includeServiceRoleKey && !serviceRoleKey) {
    throw new Error('The local Supabase stack did not provide its service role key.');
  }
  return includeServiceRoleKey ? { url, publishableKey, serviceRoleKey } : { url, publishableKey };
}

export function getLocalSupabaseStatusArgs() {
  return ['status', '--env'];
}

export function loadLocalSupabaseEnv({ executor = execFileSync, env = process.env, includeServiceRoleKey = false } = {}) {
  let output;
  try {
    const cliPath = resolve(process.platform === 'win32' ? 'node_modules/.bin/supabase.cmd' : 'node_modules/.bin/supabase');
    output = executor(cliPath, getLocalSupabaseStatusArgs(), {
      encoding: 'utf8',
      shell: process.platform === 'win32',
      env,
    });
  } catch {
    throw new Error('Could not read local Supabase settings. Start the local stack before running local Supabase tasks.');
  }
  return parseLocalSupabaseEnv(output, { includeServiceRoleKey });
}

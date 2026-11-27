import { createClient } from 'npm:@supabase/supabase-js@2.88.0';
import { createArtworkPromotion, createPublishedPayload, createPublicStorageUrl, validateDraftPayload } from '../_shared/publish-content-core.mjs';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse(405, { error: 'Use POST to publish a content draft.' });

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const publishableKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !publishableKey || !serviceKey) {
    return jsonResponse(500, { error: 'Publishing is not configured on this Supabase project.' });
  }

  const authorization = request.headers.get('Authorization') ?? '';
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return jsonResponse(401, { error: 'Sign in with the owner account before publishing.' });

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const serviceClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return jsonResponse(401, { error: 'Your owner session is invalid or has expired.' });
  if (authData.user.app_metadata?.role !== 'owner') {
    return jsonResponse(403, { error: 'Owner access is required to publish content.' });
  }

  let body: { versionId?: unknown; action?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: 'Provide a content version to publish.' });
  }
  if (typeof body.versionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.versionId)) {
    return jsonResponse(400, { error: 'Provide a valid content version to publish.' });
  }
  if (body.action !== undefined && body.action !== 'unpublish' && body.action !== 'rebuild') {
    return jsonResponse(400, { error: 'Invalid content action.' });
  }

  const { data: version, error: versionError } = await userClient
    .from('content_versions')
    .select('id, content_item_id, version_number, status, payload, content_items!inner(kind, slug)')
    .eq('id', body.versionId)
    .maybeSingle();
  if (versionError || !version) return jsonResponse(404, { error: 'That content version was not found.' });

  const item = version.content_items as unknown as { kind: string; slug: string };
  if (body.action === 'unpublish' && version.status !== 'published') {
    return jsonResponse(409, { error: 'Only a published version can be unpublished.' });
  }
  if (body.action === 'rebuild' && version.status !== 'archived') {
    return jsonResponse(409, { error: 'Only an archived version can request this rebuild.' });
  }
  if (!body.action && version.status !== 'published' && version.status !== 'draft') {
    return jsonResponse(409, { error: 'Only an active draft can be published.' });
  }

  let publishedPayload = version.payload as Record<string, unknown>;
  let copiedAsset: { destinationBucket: string; destinationPath: string } | null = null;
  if (!body.action && version.status === 'draft') {
    const issues = validateDraftPayload(item.kind, item.slug, publishedPayload);
    if (issues.length) return jsonResponse(422, { error: 'Complete the required fields and source links before publishing.' });

    let promotion;
    try {
      promotion = createArtworkPromotion({
        userId: authData.user.id,
        kind: item.kind,
        slug: item.slug,
        versionNumber: version.version_number,
        payload: publishedPayload,
      });
    } catch {
      return jsonResponse(422, { error: 'The uploaded artwork reference is invalid for this owner and entry.' });
    }

    if (promotion) {
      const { error: copyError } = await serviceClient.storage
        .from(promotion.sourceBucket)
        .copy(promotion.sourcePath, promotion.destinationPath, { destinationBucket: promotion.destinationBucket });
      if (copyError) return jsonResponse(502, { error: 'The private artwork could not be copied to published storage.' });
      copiedAsset = { destinationBucket: promotion.destinationBucket, destinationPath: promotion.destinationPath };
      const publicUrl = createPublicStorageUrl(request.url, promotion.destinationBucket, promotion.destinationPath);
      publishedPayload = createPublishedPayload(publishedPayload, publicUrl);
    }
  }

  // ASVS 8.2.1 and 8.3.1: the owner-checked RPC enforces authorization server-side.
  const { error: publishError } = body.action === 'rebuild'
    ? { error: null }
    : body.action === 'unpublish'
      ? await userClient.rpc('unpublish_content_version', { p_version_id: version.id })
      : await userClient.rpc('publish_content_version', { p_version_id: version.id, p_payload: publishedPayload });
  if (publishError) {
    if (copiedAsset) {
      await serviceClient.storage.from(copiedAsset.destinationBucket).remove([copiedAsset.destinationPath]);
    }
    return jsonResponse(409, { error: 'The draft could not be published. Refresh the entry and try again.' });
  }

  const actionLabel = body.action === 'unpublish' ? 'unpublished' : body.action === 'rebuild' ? 'unchanged' : 'published';
  const actionResult = { published: actionLabel === 'published', unpublished: actionLabel === 'unpublished', rebuild: body.action === 'rebuild' };
  const deployHook = Deno.env.get('VERCEL_DEPLOY_HOOK');
  if (!deployHook) {
    return jsonResponse(200, {
      ...actionResult,
      build: { status: 'rejected', message: `The content is ${actionLabel} in Supabase, but no Vercel Deploy Hook is configured.` },
    });
  }

  try {
    const hookResponse = await fetch(deployHook, { method: 'POST' });
    if (!hookResponse.ok) {
      return jsonResponse(200, {
        ...actionResult,
        build: { status: 'rejected', message: `The content is ${actionLabel} in Supabase, but Vercel rejected the build request.` },
      });
    }

    let job: { id?: string; state?: string } = {};
    try {
      const hookBody = await hookResponse.json();
      job = hookBody?.job ?? {};
    } catch {
      // A successful Deploy Hook can return an empty response.
    }
    return jsonResponse(200, {
      ...actionResult,
      build: { status: 'queued', jobId: job.id ?? null, state: job.state ?? 'PENDING' },
    });
  } catch {
    return jsonResponse(200, {
      ...actionResult,
      build: { status: 'rejected', message: `The content is ${actionLabel} in Supabase, but Vercel could not be reached.` },
    });
  }
});

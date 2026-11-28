import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ContentKind,
  ContentItemRecord,
  ContentVersionRecord,
} from '../../content/admin-content';
import { isSafeArtworkSource, validateArtworkUpload, validateContentPayload } from '../../content/admin-content';
import type { EntrySection, EntrySource, LibraryEntry } from '../../content/library';
import EntryPage from '../../pages/entry';

type EditorState = {
  itemId: string | null;
  kind: ContentKind;
  slug: string;
  payload: Record<string, unknown>;
};

type ItemWithVersions = ContentItemRecord & { versions: ContentVersionRecord[] };

const kinds: Array<{ value: ContentKind; label: string }> = [
  { value: 'philosopher', label: 'Philosopher' },
  { value: 'idea', label: 'Idea' },
  { value: 'work', label: 'Work' },
  { value: 'featured_quote', label: 'Featured quote' },
];

function text(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function emptyPayload(kind: ContentKind): Record<string, unknown> {
  const artwork = kind === 'philosopher'
    ? { kind: 'portrait', src: '', alt: '', creator: '', sourceTitle: '', license: '', licenseHref: '' }
    : kind === 'work'
      ? { kind: 'cover', src: '', alt: '', credit: '' }
      : { kind: 'concept', src: '', alt: '', credit: 'Original conceptual artwork by Aporia.' };

  if (kind === 'featured_quote') {
    return {
      text: '', speaker: '', work: '', passage: '', translator: '', context: '', sourceHref: '', philosopherHref: '',
      artwork: { kind: 'concept', src: '', alt: '', credit: 'Original conceptual artwork by Aporia.' },
    };
  }

  const payload: Record<string, unknown> = {
    title: '', summary: '', artwork,
    sections: [{ heading: '', paragraphs: [''] }],
    sources: [{ label: '', href: '' }],
  };
  if (kind === 'philosopher') payload.lifespan = '';
  if (kind === 'work') {
    Object.assign(payload, {
      author: '', attribution: '', originalTitle: '', compositionDate: '', translator: '',
      readingHref: '', readingLabel: '', rightsNote: '',
    });
  }
  return payload;
}

function clonePayload(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return JSON.parse(JSON.stringify(value)) as Record<string, unknown>;
  }
  return {};
}

export default function AdminEntries({ client }: { client: SupabaseClient }) {
  const [items, setItems] = useState<ItemWithVersions[]>([]);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [kindFilter, setKindFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [privatePreviewUrl, setPrivatePreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [selectedMediaVersion, setSelectedMediaVersion] = useState('');

  const artwork = editor?.payload.artwork as Record<string, unknown> | undefined;
  const storagePath = text(artwork?.storagePath);

  const loadItems = useCallback(async () => {
    setLoading(true);
    const { data: itemData, error: itemError } = await client
      .from('content_items')
      .select('id, kind, slug, created_at, updated_at')
      .order('updated_at', { ascending: false });

    if (itemError) {
      setError('Could not load content. Refresh the page and try again.');
      setLoading(false);
      return;
    }

    const rows = (itemData ?? []) as ContentItemRecord[];
    const ids = rows.map((row) => row.id);
    const { data: versionData, error: versionError } = ids.length
      ? await client
        .from('content_versions')
        .select('id, content_item_id, version_number, status, payload, edited_by, created_at')
        .in('content_item_id', ids)
        .order('version_number', { ascending: false })
      : { data: [], error: null };

    if (versionError) {
      setError('Could not load content versions. Refresh the page and try again.');
      setLoading(false);
      return;
    }

    const versions = (versionData ?? []) as ContentVersionRecord[];
    setItems(rows.map((row) => ({
      ...row,
      versions: versions.filter((version) => version.content_item_id === row.id),
    })));
    setLoading(false);
  }, [client]);

  useEffect(() => { void loadItems(); }, [loadItems]);

  useEffect(() => {
    if (!storagePath) {
      setPrivatePreviewUrl('');
      return;
    }
    let active = true;
    void client.storage.from('content-drafts').createSignedUrl(storagePath, 600).then(({ data, error: signedUrlError }) => {
      if (!active) return;
      if (signedUrlError || !data?.signedUrl) {
        setPrivatePreviewUrl('');
        return;
      }
      setPrivatePreviewUrl(data.signedUrl);
    });
    return () => { active = false; };
  }, [client, storagePath]);

  const visibleItems = useMemo(() => items.filter((item) => {
    if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
    if (statusFilter !== 'all' && !item.versions.some((version) => version.status === statusFilter)) return false;
    const query = search.trim().toLocaleLowerCase();
    const payload = item.versions[0]?.payload as unknown as Record<string, unknown> | undefined;
    if (query && ![item.slug, text(payload?.title), text(payload?.text), text(payload?.speaker)].some((value) => value.toLocaleLowerCase().includes(query))) return false;
    return true;
  }), [items, kindFilter, statusFilter, search]);

  const publishedCount = items.filter((item) => item.versions.some((version) => version.status === 'published')).length;
  const draftCount = items.filter((item) => item.versions.some((version) => version.status === 'draft')).length;

  function selectKind(kind: string) {
    setKindFilter(kind);
    setStatusFilter('all');
    setSearch('');
  }

  function updatePayload(field: string, value: unknown) {
    setEditor((current) => current ? {
      ...current,
      payload: { ...current.payload, [field]: value },
    } : current);
  }

  function updateArtwork(field: string, value: string) {
    setEditor((current) => current ? {
      ...current,
      payload: {
        ...current.payload,
        artwork: { ...(current.payload.artwork as Record<string, unknown>), [field]: value },
      },
    } : current);
  }

  async function uploadDraftArtwork(file: File | undefined) {
    if (!editor || !file) return;
    const uploadValidationIssue = validateArtworkUpload(file);
    if (uploadValidationIssue === 'artwork.file_type_invalid') {
      setError('Choose a JPEG, PNG, or WebP image. SVG uploads are not accepted.');
      return;
    }
    if (uploadValidationIssue) {
      setError('Choose an image larger than 0 bytes and smaller than 10 MB.');
      return;
    }
    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = extensions[file.type];
    if (!extension) return;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(editor.slug)) {
      setError('Enter a valid slug before uploading artwork.');
      return;
    }

    setUploading(true);
    setError('');
    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError || !userData.user) {
      setUploading(false);
      setError('Your owner session expired. Sign in again before uploading.');
      return;
    }

    const path = 'drafts/' + userData.user.id + '/' + editor.slug + '/' + crypto.randomUUID() + '.' + extension;
    const { error: uploadError } = await client.storage.from('content-drafts').upload(path, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });
    if (uploadError) {
      setUploading(false);
      setError('Artwork upload failed. Check the image and try again.');
      return;
    }

    const { data: signedData, error: signedError } = await client.storage
      .from('content-drafts')
      .createSignedUrl(path, 600);
    if (signedError || !signedData?.signedUrl) {
      setUploading(false);
      await client.storage.from('content-drafts').remove([path]);
      setError('Artwork uploaded, but its private preview could not be created. Try again.');
      return;
    }

    setEditor((current) => current ? {
      ...current,
      payload: {
        ...current.payload,
        artwork: {
          ...(current.payload.artwork as Record<string, unknown>),
          src: '',
          storageBucket: 'content-drafts',
          storagePath: path,
          sourceTitle: file.name,
        },
      },
    } : current);
    setPrivatePreviewUrl(signedData.signedUrl);
    setUploading(false);
    setMessage('Artwork uploaded privately. Add its creator, source, license, and alternative text before saving.');
  }

  function updateSection(index: number, field: 'heading' | 'paragraphs', value: string) {
    const sections = Array.isArray(editor?.payload.sections) ? [...editor.payload.sections as EntrySection[]] : [];
    if (!sections[index]) return;
    sections[index] = field === 'heading'
      ? { ...sections[index], heading: value }
      : { ...sections[index], paragraphs: value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean) };
    updatePayload('sections', sections);
  }

  function updateSource(index: number, field: keyof EntrySource, value: string) {
    const sources = Array.isArray(editor?.payload.sources) ? [...editor.payload.sources as EntrySource[]] : [];
    if (!sources[index]) return;
    sources[index] = { ...sources[index], [field]: value };
    updatePayload('sources', sources);
  }

  function openNew() {
    const kind: ContentKind = 'idea';
    setEditor({ itemId: null, kind, slug: '', payload: emptyPayload(kind) });
    setMessage('');
    setError('');
    setPrivatePreviewUrl('');
    setSelectedMediaVersion('');
  }

  function openItem(item: ItemWithVersions) {
    const version = item.versions.find((candidate) => candidate.status === 'draft') ?? item.versions[0];
    if (!version) return;
    setEditor({
      itemId: item.id,
      kind: item.kind,
      slug: item.slug,
      payload: clonePayload(version.payload),
    });
    setMessage('');
    setError('');
    setSelectedMediaVersion('');
  }

  function reuseArtwork(versionId: string) {
    const version = versions.find((candidate) => candidate.id === versionId);
    const versionPayload = version?.payload as unknown as Record<string, unknown> | undefined;
    const savedArtwork = versionPayload?.artwork;
    if (!version || !savedArtwork || typeof savedArtwork !== 'object' || Array.isArray(savedArtwork)) return;
    if (!text((savedArtwork as Record<string, unknown>).storagePath)) return;
    setEditor((current) => current ? {
      ...current,
      payload: { ...current.payload, artwork: clonePayload(savedArtwork) },
    } : current);
    setSelectedMediaVersion(version.id);
    setError('');
    setMessage('Reused artwork from version ' + version.version_number + '.');
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    const issues = validateContentPayload(editor.kind, editor.slug, editor.payload, { allowPrivateMedia: true });
    if (issues.length) {
      setError('Complete the required fields and use HTTPS for source links before saving.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');
    const { data, error: saveError } = await client.rpc('save_content_draft', {
      p_kind: editor.kind,
      p_slug: editor.slug,
      p_payload: editor.payload,
      p_item_id: editor.itemId,
    });
    setBusy(false);
    if (saveError) {
      setError(saveError.code === '23505'
        ? 'That slug already exists for this content type.'
        : 'Could not save this draft. Check your connection and try again.');
      return;
    }

    const saved = data as ContentVersionRecord;
    setEditor({ ...editor, itemId: saved.content_item_id });
    setMessage('Draft version ' + saved.version_number + ' saved.');
    await loadItems();
  }

  async function publishDraft(version: ContentVersionRecord) {
    setBusy(true);
    setError('');
    setMessage('');
    const { data, error: publishError } = await client.functions.invoke('publish-content', {
      body: { versionId: version.id },
    });
    setBusy(false);
    if (publishError || !data?.published) {
      setError('Could not publish this draft. Check its required fields and try again.');
      return;
    }

    if (data.build?.status === 'queued') {
      const jobSuffix = data.build.jobId ? ' (job ' + data.build.jobId + ')' : '';
      const action = version.status === 'published' ? 'Vercel build queued' : 'Published in Supabase. Vercel build queued';
      setMessage(action + jobSuffix + '.');
    } else {
      setMessage(data.build?.message || 'Published in Supabase, but the Vercel build request was rejected.');
    }
    await loadItems();
  }

  async function unpublishVersion(version: ContentVersionRecord, retry = false) {
    if (!retry && !window.confirm('Unpublish this entry? It will be removed from the public site after a successful rebuild.')) return;
    setBusy(true);
    setError('');
    setMessage('');
    const { data, error: actionError } = await client.functions.invoke('publish-content', {
      body: { versionId: version.id, action: retry ? 'rebuild' : 'unpublish' },
    });
    setBusy(false);
    if (actionError || !(retry ? data?.rebuild : data?.unpublished)) {
      setError(retry ? 'Could not request the rebuild. Try again.' : 'Could not unpublish this version. Refresh the entry and try again.');
      return;
    }
    if (data.build?.status === 'queued') {
      setMessage((retry ? 'Vercel build queued.' : 'Unpublished in Supabase. Vercel build queued.') + ' The public site updates after the build completes.');
    } else {
      setMessage((data.build?.message || 'Unpublished in Supabase, but the build request was rejected.') + ' The public site has not been rebuilt.');
    }
    await loadItems();
  }

  async function archiveDraft(version: ContentVersionRecord) {
    setBusy(true);
    const { error: archiveError } = await client
      .from('content_versions')
      .update({ status: 'archived' })
      .eq('id', version.id);
    setBusy(false);
    if (archiveError) {
      setError('Could not archive this draft.');
      return;
    }
    setMessage('Draft archived.');
    await loadItems();
  }

  async function restoreVersion(item: ItemWithVersions, version: ContentVersionRecord) {
    setBusy(true);
    const { error: restoreError } = await client.rpc('save_content_draft', {
      p_kind: item.kind,
      p_slug: item.slug,
      p_payload: version.payload,
      p_item_id: item.id,
    });
    setBusy(false);
    if (restoreError) {
      setError('Could not restore this version as a draft.');
      return;
    }
    setMessage('Version ' + version.version_number + ' restored as a new draft.');
    await loadItems();
    setEditor({ itemId: item.id, kind: item.kind, slug: item.slug, payload: clonePayload(version.payload) });
  }

  function changeKind(kind: ContentKind) {
    setEditor((current) => current ? { ...current, kind, payload: emptyPayload(kind) } : current);
  }

  const sections = Array.isArray(editor?.payload.sections) ? editor?.payload.sections as EntrySection[] : [];
  const sources = Array.isArray(editor?.payload.sources) ? editor?.payload.sources as EntrySource[] : [];
  const currentItem = editor?.itemId ? items.find((item) => item.id === editor.itemId) : undefined;
  const versions = currentItem?.versions ?? [];
  const reusableMedia = versions.filter((version) => {
    const payload = version.payload as unknown as Record<string, unknown>;
    const versionArtwork = payload.artwork as Record<string, unknown> | undefined;
    return Boolean(text(versionArtwork?.storagePath));
  });
  const previewArtworkSource = storagePath ? privatePreviewUrl : text(artwork?.src);
  const previewPayload = editor ? {
    ...editor.payload,
    artwork: { ...artwork, src: previewArtworkSource },
  } : null;
  const previewIssues = editor
    ? validateContentPayload(editor.kind, editor.slug, editor.payload, { allowPrivateMedia: true })
    : [];
  const previewEntry = editor && previewPayload && editor.kind !== 'featured_quote' &&
    previewArtworkSource && previewIssues.length === 0
    ? { ...previewPayload, kind: editor.kind, slug: editor.slug } as unknown as LibraryEntry
    : null;

  return (
    <div className="admin-content-tools">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__intro"><span>WORKSPACE</span><strong>Content studio</strong><p>Manage your library, one entry at a time.</p></div>
        <nav className="admin-side-nav" aria-label="Content sections">
          <span className="admin-side-nav__label">LIBRARY</span>
          {[{ value: 'all', label: 'All content', icon: '▦' }, { value: 'philosopher', label: 'Philosophers', icon: '◉' }, { value: 'idea', label: 'Ideas', icon: '✳' }, { value: 'work', label: 'Works', icon: '▤' }, { value: 'featured_quote', label: 'Featured quote', icon: '❝' }].map((section) => (
            <button key={section.value} type="button" disabled={Boolean(editor)} className={kindFilter === section.value ? 'is-active' : ''} aria-current={kindFilter === section.value ? 'page' : undefined} onClick={() => selectKind(section.value)}>
              <span aria-hidden="true">{section.icon}</span><span>{section.label}</span><small>{loading ? '–' : section.value === 'all' ? items.length : items.filter((item) => item.kind === section.value).length}</small>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar__note"><span aria-hidden="true">◈</span><div><strong>Private workspace</strong><p>Drafts are visible only to you.</p></div></div>
      </aside>
      <div className="admin-workspace">
      <div className="admin-content-toolbar">
        <div><p className="admin-breadcrumb">Workspace <span>/</span> {editor ? 'Editor' : 'Library'}</p><h2>{editor ? 'Content editor' : 'Content library'}</h2><p>{editor ? 'Shape the story before it reaches your readers.' : 'Your collection, thoughtfully organized.'}</p></div>
        {!editor && <button className="button-link admin-new-content" type="button" onClick={openNew}><span aria-hidden="true">＋</span> New content</button>}
      </div>

      {message && <p className="admin-notice" role="status">{message}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      {!editor && (
        <section className="admin-content-list" aria-labelledby="admin-content-list-title">
          <div className="admin-overview" aria-label="Library overview">
            <div><span>ALL ENTRIES</span><strong>{loading ? '–' : items.length}</strong><p>Across your library</p></div>
            <div><span>PUBLISHED</span><strong>{loading ? '–' : publishedCount}</strong><p>Published records</p></div>
            <div><span>ACTIVE DRAFTS</span><strong>{loading ? '–' : draftCount}</strong><p>In progress</p></div>
          </div>
          <div className="admin-list-heading"><div><h2 id="admin-content-list-title">All entries</h2><p>Browse and manage your content.</p></div><span>{loading ? 'Loading…' : visibleItems.length + (visibleItems.length === 1 ? ' entry' : ' entries')}</span></div>
          <div className="admin-filters">
            <label className="admin-search">Search content<input type="search" placeholder="Search by title or slug" value={search} onChange={(event) => setSearch(event.currentTarget.value)} /></label>
            <label>Content kind
              <select value={kindFilter} onChange={(event) => setKindFilter(event.currentTarget.value)}>
                <option value="all">All kinds</option>
                {kinds.map((kind) => <option key={kind.value} value={kind.value}>{kind.label}</option>)}
              </select>
            </label>
            <label>Version status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.currentTarget.value)}>
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>
          {loading ? <p role="status">Loading content…</p> : visibleItems.length === 0
            ? <div className="admin-empty"><strong>No entries match your filters.</strong><p>Try a different search or choose another content type.</p></div>
            : (
              <ul className="admin-entry-list">
                {visibleItems.map((item) => {
                  const latest = item.versions[0];
                  const latestPayload = latest?.payload as unknown as Record<string, unknown> | undefined;
                  const title = text(latestPayload?.title) || text(latestPayload?.text) || item.slug;
                  return (
                    <li key={item.id} data-content-item-id={item.id}>
                      <div className="admin-entry-identity">
                        <span className="admin-entry-icon" aria-hidden="true">{item.kind === 'philosopher' ? 'Φ' : item.kind === 'idea' ? '✳' : item.kind === 'work' ? '▤' : '❝'}</span>
                        <div>
                        <h3>{title}</h3>
                        <p>{item.slug}</p>
                        </div>
                      </div>
                      <div className="admin-entry-meta"><span>{kinds.find((kind) => kind.value === item.kind)?.label}</span><span className={'admin-status admin-status--' + (latest?.status ?? 'empty')}>{latest?.status ?? 'empty'}</span><span>v{latest?.version_number ?? 0}</span></div>
                      <div className="admin-entry-actions">
                      <button type="button" onClick={() => openItem(item)}>Edit draft</button>
                      {item.versions.filter((version) => version.status === 'draft').map((version) => (
                        <button key={version.id} type="button" disabled={busy} onClick={() => void publishDraft(version)}>
                          Publish version {version.version_number}
                        </button>
                      ))}
                      {item.versions.filter((version) => version.status === 'published').map((version) => (
                        <span key={version.id}>
                          <button type="button" disabled={busy} onClick={() => void publishDraft(version)}>
                            Rebuild published version {version.version_number}
                          </button>
                          <button type="button" disabled={busy} onClick={() => void unpublishVersion(version)}>
                            Unpublish version {version.version_number}
                          </button>
                        </span>
                      ))}
                      {!item.versions.some((version) => version.status === 'published') && item.versions.find((version) => version.status === 'archived') && (
                        <button type="button" disabled={busy} onClick={() => void unpublishVersion(item.versions.find((version) => version.status === 'archived')!, true)}>
                          Rebuild site
                        </button>
                      )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
        </section>
      )}

      {editor && (
        <div className="admin-editor-layout">
          <form className="admin-editor" data-content-item-id={editor.itemId ?? undefined} data-storage-path={storagePath || undefined} onSubmit={saveDraft}>
            <div className="admin-editor-heading">
              <div>
                <p className="eyebrow">{editor.itemId ? 'Edit entry' : 'New entry'}</p>
                <h2>{editor.itemId ? 'Save a new draft snapshot' : 'Create a content draft'}</h2>
              </div>
              <button type="button" onClick={() => { setEditor(null); setError(''); setMessage(''); }}>Back to entries</button>
            </div>

            <label>Content kind
              <select value={editor.kind} disabled={Boolean(editor.itemId)} onChange={(event) => changeKind(event.currentTarget.value as ContentKind)}>
                {kinds.map((kind) => <option key={kind.value} value={kind.value}>{kind.label}</option>)}
              </select>
            </label>
            <label>Slug
              <input value={editor.slug} disabled={Boolean(editor.itemId)} required onChange={(event) => setEditor({ ...editor, slug: event.currentTarget.value })} />
            </label>

            {editor.kind === 'featured_quote' ? (
              <>
                <label>Quote text<textarea value={text(editor.payload.text)} onChange={(event) => updatePayload('text', event.currentTarget.value)} /></label>
                <label>Speaker<textarea value={text(editor.payload.speaker)} onChange={(event) => updatePayload('speaker', event.currentTarget.value)} /></label>
                <label>Work<input value={text(editor.payload.work)} onChange={(event) => updatePayload('work', event.currentTarget.value)} /></label>
                <label>Passage<input value={text(editor.payload.passage)} onChange={(event) => updatePayload('passage', event.currentTarget.value)} /></label>
                <label>Translator<input value={text(editor.payload.translator)} onChange={(event) => updatePayload('translator', event.currentTarget.value)} /></label>
                <label>Context<textarea value={text(editor.payload.context)} onChange={(event) => updatePayload('context', event.currentTarget.value)} /></label>
                <label>Source URL<input type="url" value={text(editor.payload.sourceHref)} onChange={(event) => updatePayload('sourceHref', event.currentTarget.value)} /></label>
                <label>Philosopher profile path<input value={text(editor.payload.philosopherHref)} onChange={(event) => updatePayload('philosopherHref', event.currentTarget.value)} placeholder="/philosophers/example/" /></label>
              </>
            ) : (
              <>
                <label>Title<input value={text(editor.payload.title)} onChange={(event) => updatePayload('title', event.currentTarget.value)} /></label>
                <label>Summary<textarea value={text(editor.payload.summary)} onChange={(event) => updatePayload('summary', event.currentTarget.value)} /></label>
                {editor.kind === 'philosopher' && <label>Lifespan<input value={text(editor.payload.lifespan)} onChange={(event) => updatePayload('lifespan', event.currentTarget.value)} /></label>}
                {editor.kind === 'work' && <>
                  <label>Author<input value={text(editor.payload.author)} onChange={(event) => updatePayload('author', event.currentTarget.value)} /></label>
                  <label>Attribution<input value={text(editor.payload.attribution)} onChange={(event) => updatePayload('attribution', event.currentTarget.value)} /></label>
                  <label>Original title<input value={text(editor.payload.originalTitle)} onChange={(event) => updatePayload('originalTitle', event.currentTarget.value)} /></label>
                  <label>Composition date<input value={text(editor.payload.compositionDate)} onChange={(event) => updatePayload('compositionDate', event.currentTarget.value)} /></label>
                  <label>Translator<input value={text(editor.payload.translator)} onChange={(event) => updatePayload('translator', event.currentTarget.value)} /></label>
                  <label>Reading URL<input type="url" value={text(editor.payload.readingHref)} onChange={(event) => updatePayload('readingHref', event.currentTarget.value)} /></label>
                  <label>Reading link label<input value={text(editor.payload.readingLabel)} onChange={(event) => updatePayload('readingLabel', event.currentTarget.value)} /></label>
                  <label>Rights note<textarea value={text(editor.payload.rightsNote)} onChange={(event) => updatePayload('rightsNote', event.currentTarget.value)} /></label>
                </>}
                <fieldset className="admin-fieldset">
                  <legend>Artwork and attribution</legend>
                  <label>Artwork source<input value={text(artwork?.src)} onChange={(event) => updateArtwork('src', event.currentTarget.value)} /></label>
                  <label>Artwork alternative text<input value={text(artwork?.alt)} onChange={(event) => updateArtwork('alt', event.currentTarget.value)} /></label>
                  <label>Upload artwork image<input aria-label="Upload artwork image" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => void uploadDraftArtwork(event.currentTarget.files?.[0])} /></label>
                  <p className="admin-upload-help">JPEG, PNG, or WebP · maximum 10 MB. SVG uploads are not accepted.</p>
                  {reusableMedia.length > 0 && <label>Reuse saved draft artwork
                    <select aria-label="Reuse saved draft artwork" value={selectedMediaVersion} onChange={(event) => reuseArtwork(event.currentTarget.value)}>
                      <option value="">Choose an earlier version</option>
                      {reusableMedia.map((version) => <option key={version.id} value={version.id}>Version {version.version_number} · {version.status}</option>)}
                    </select>
                  </label>}
                  {editor.kind === 'philosopher' ? <>
                    <label>Creator<input value={text(artwork?.creator)} onChange={(event) => updateArtwork('creator', event.currentTarget.value)} /></label>
                    <label>Source title<input value={text(artwork?.sourceTitle)} onChange={(event) => updateArtwork('sourceTitle', event.currentTarget.value)} /></label>
                    <label>License<input value={text(artwork?.license)} onChange={(event) => updateArtwork('license', event.currentTarget.value)} /></label>
                    <label>License URL<input type="url" value={text(artwork?.licenseHref)} onChange={(event) => updateArtwork('licenseHref', event.currentTarget.value)} /></label>
                  </> : <>
                    <label>Artwork credit<input value={text(artwork?.credit)} onChange={(event) => updateArtwork('credit', event.currentTarget.value)} /></label>
                    {storagePath && <>
                      <label>Creator<input value={text(artwork?.creator)} onChange={(event) => updateArtwork('creator', event.currentTarget.value)} /></label>
                      <label>Source title<input value={text(artwork?.sourceTitle)} onChange={(event) => updateArtwork('sourceTitle', event.currentTarget.value)} /></label>
                      <label>License<input value={text(artwork?.license)} onChange={(event) => updateArtwork('license', event.currentTarget.value)} /></label>
                      <label>License URL<input type="url" value={text(artwork?.licenseHref)} onChange={(event) => updateArtwork('licenseHref', event.currentTarget.value)} /></label>
                    </>}
                  </>}
                </fieldset>
                <fieldset className="admin-fieldset">
                  <legend>Ordered sections</legend>
                  {sections.map((section, index) => <div className="admin-repeater" key={index}>
                    <label>Section {index + 1} heading<input value={section.heading} onChange={(event) => updateSection(index, 'heading', event.currentTarget.value)} /></label>
                    <label>Section {index + 1} paragraphs<textarea value={section.paragraphs.join('\n\n')} onChange={(event) => updateSection(index, 'paragraphs', event.currentTarget.value)} /></label>
                    <button type="button" onClick={() => updatePayload('sections', sections.filter((_, sectionIndex) => sectionIndex !== index))}>Remove section</button>
                  </div>)}
                  <button type="button" onClick={() => updatePayload('sections', [...sections, { heading: '', paragraphs: [''] }])}>Add section</button>
                </fieldset>
                <fieldset className="admin-fieldset">
                  <legend>Sources</legend>
                  {sources.map((source, index) => <div className="admin-repeater" key={index}>
                    <label>Source {index + 1} label<input value={source.label} onChange={(event) => updateSource(index, 'label', event.currentTarget.value)} /></label>
                    <label>Source {index + 1} URL<input type="url" value={source.href} onChange={(event) => updateSource(index, 'href', event.currentTarget.value)} /></label>
                    <button type="button" onClick={() => updatePayload('sources', sources.filter((_, sourceIndex) => sourceIndex !== index))}>Remove source</button>
                  </div>)}
                  <button type="button" onClick={() => updatePayload('sources', [...sources, { label: '', href: '' }])}>Add source</button>
                </fieldset>
              </>
            )}

            {editor.kind === 'featured_quote' && <fieldset className="admin-fieldset">
              <legend>Artwork</legend>
              <label>Artwork source<input value={text(artwork?.src)} onChange={(event) => updateArtwork('src', event.currentTarget.value)} /></label>
              <label>Artwork alternative text<input value={text(artwork?.alt)} onChange={(event) => updateArtwork('alt', event.currentTarget.value)} /></label>
              <label>Upload artwork image<input aria-label="Upload artwork image" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => void uploadDraftArtwork(event.currentTarget.files?.[0])} /></label>
              <p className="admin-upload-help">JPEG, PNG, or WebP · maximum 10 MB. SVG uploads are not accepted.</p>
              {reusableMedia.length > 0 && <label>Reuse saved draft artwork
                <select aria-label="Reuse saved draft artwork" value={selectedMediaVersion} onChange={(event) => reuseArtwork(event.currentTarget.value)}>
                  <option value="">Choose an earlier version</option>
                  {reusableMedia.map((version) => <option key={version.id} value={version.id}>Version {version.version_number} · {version.status}</option>)}
                </select>
              </label>}
              <label>Artwork credit<input value={text(artwork?.credit)} onChange={(event) => updateArtwork('credit', event.currentTarget.value)} /></label>
              {storagePath && <>
                <label>Creator<input value={text(artwork?.creator)} onChange={(event) => updateArtwork('creator', event.currentTarget.value)} /></label>
                <label>Source title<input value={text(artwork?.sourceTitle)} onChange={(event) => updateArtwork('sourceTitle', event.currentTarget.value)} /></label>
                <label>License<input value={text(artwork?.license)} onChange={(event) => updateArtwork('license', event.currentTarget.value)} /></label>
                <label>License URL<input type="url" value={text(artwork?.licenseHref)} onChange={(event) => updateArtwork('licenseHref', event.currentTarget.value)} /></label>
              </>}
            </fieldset>}

            <div className="admin-form-actions">
              <button className="button-link" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button>
              {editor.itemId && versions.filter((version) => version.status === 'draft').map((version) => (
                <button key={version.id} type="button" disabled={busy} onClick={() => void archiveDraft(version)}>Archive draft</button>
              ))}
            </div>
          </form>

          <aside className="admin-preview" aria-labelledby="admin-preview-title">
            <p className="eyebrow">Private preview</p>
            <h2 id="admin-preview-title">Preview: {text(editor.payload.title) || text(editor.payload.text) || 'Untitled'}</h2>
            {previewEntry ? <div className="admin-preview__surface"><EntryPage entry={previewEntry} /></div> : (
              editor.kind === 'featured_quote' ? <article className="admin-quote-preview">
                <blockquote>{text(editor.payload.text) || 'Quote text'}</blockquote>
                <p>{text(editor.payload.speaker) || 'Speaker'} · {text(editor.payload.work) || 'Work'} · {text(editor.payload.passage) || 'Passage'}</p>
                <p>{text(editor.payload.context) || 'Quote context'}</p>
                {(storagePath ? Boolean(privatePreviewUrl) : isSafeArtworkSource(previewArtworkSource)) && <figure>
                  <img src={previewArtworkSource} alt={text(artwork?.alt)} />
                  <figcaption>{text(artwork?.credit)}</figcaption>
                </figure>}
              </article> : <p>Complete the required fields and HTTPS source links to render the private page preview.</p>
            )}
            {versions.length > 0 && <div className="admin-version-history">
              <h3>Version history</h3>
              {versions.map((version) => <div key={version.id}>
                <span>Version {version.version_number} · {version.status}</span>
                {version.status === 'archived' && <button type="button" aria-label={'Restore version ' + version.version_number + ' as draft'} disabled={busy} onClick={() => currentItem && void restoreVersion(currentItem, version)}>Restore as draft</button>}
              </div>)}
            </div>}
          </aside>
        </div>
      )}
      </div>
    </div>
  );
}

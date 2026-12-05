'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  ExternalLink,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CONNECTION_TYPES,
  type ConnectionStatus,
  type ConnectionType,
  type FeaturedConnectionAuditEntry,
  type FeaturedConnectionRecord,
} from '@/lib/cms/featuredConnectionsTypes';

export interface ProjectRefOption {
  id: string;
  slug: string;
  title: string;
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminConnectionsWorkspace({
  initialConnections,
  projects,
  canPublish,
}: {
  initialConnections: FeaturedConnectionRecord[];
  projects: ProjectRefOption[];
  canPublish: boolean;
}) {
  const router = useRouter();
  const [connections, setConnections] = useState<FeaturedConnectionRecord[]>(initialConnections);
  const [selectedId, setSelectedId] = useState<string | null>(initialConnections[0]?.id ?? null);
  const [isCreating, setIsCreating] = useState(initialConnections.length === 0);

  const [displayName, setDisplayName] = useState('');
  const [connectionType, setConnectionType] = useState<ConnectionType>('Builder');
  const [description, setDescription] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [workImages, setWorkImages] = useState<string[]>([]);
  const [linkedProjectId, setLinkedProjectId] = useState('');
  const [publishAt, setPublishAt] = useState('');
  const [unpublishAt, setUnpublishAt] = useState('');
  const [approvalConfirmed, setApprovalConfirmed] = useState(false);

  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [auditEntries, setAuditEntries] = useState<FeaturedConnectionAuditEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selected = connections.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    if (isCreating) {
      setDisplayName('');
      setConnectionType('Builder');
      setDescription('');
      setWebsiteUrl('');
      setSocialUrl('');
      setWorkImages([]);
      setLinkedProjectId('');
      setPublishAt('');
      setUnpublishAt('');
      setApprovalConfirmed(false);
      setAuditEntries([]);
      return;
    }
    if (!selected) return;
    setDisplayName(selected.display_name);
    setConnectionType(selected.connection_type);
    setDescription(selected.relationship_description);
    setWebsiteUrl(selected.website_url ?? '');
    setSocialUrl(selected.social_url ?? '');
    setWorkImages(selected.work_images ?? []);
    setLinkedProjectId(selected.linked_project_id ?? '');
    setPublishAt(toDatetimeLocalValue(selected.publish_at));
    setUnpublishAt(toDatetimeLocalValue(selected.unpublish_at));
    setApprovalConfirmed(selected.approval_confirmed);

    void fetch(`/api/admin/connections/${selected.id}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && Array.isArray(d.audit)) {
          setAuditEntries(d.audit);
        }
      })
      .catch(() => {});
  }, [selected, isCreating]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const payload = {
        display_name: displayName.trim(),
        connection_type: connectionType,
        relationship_description: description.trim(),
        website_url: websiteUrl.trim() || null,
        social_url: socialUrl.trim() || null,
        work_images: workImages,
        linked_project_id: linkedProjectId || null,
        publish_at: publishAt ? new Date(publishAt).toISOString() : null,
        unpublish_at: unpublishAt ? new Date(unpublishAt).toISOString() : null,
        approval_confirmed: approvalConfirmed,
      };

      if (isCreating) {
        const res = await fetch('/api/admin/connections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to create connection.');
        }
        const created = json.connection as FeaturedConnectionRecord;
        setConnections((prev) => [...prev, created]);
        setIsCreating(false);
        setSelectedId(created.id);
        setNotice(`Created draft connection "${created.display_name}".`);
        router.refresh();
      } else if (selected) {
        const res = await fetch(`/api/admin/connections/${selected.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to save connection.');
        }
        const updated = json.connection as FeaturedConnectionRecord;
        setConnections((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setNotice(`Saved changes to "${updated.display_name}".`);
        router.refresh();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (nextStatus: ConnectionStatus) => {
    if (!selected || busy) return;
    setBusy(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/connections/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          approval_confirmed: approvalConfirmed,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to update status.');
      }
      const updated = json.connection as FeaturedConnectionRecord;
      setConnections((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setNotice(
        nextStatus === 'published'
          ? `"${updated.display_name}" is now live on the homepage.`
          : nextStatus === 'draft'
            ? `"${updated.display_name}" unpublished and returned to Draft.`
            : `"${updated.display_name}" archived.`
      );
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleImageUpload = async (file: File | null, kind: 'profile' | 'work' = 'profile') => {
    if (!file || !selected || uploading) return;
    setUploading(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);
      const res = await fetch(`/api/admin/connections/${selected.id}/image`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Image upload failed.');
      }
      const updated = json.connection as FeaturedConnectionRecord;
      setConnections((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setWorkImages(updated.work_images ?? []);
      setNotice(kind === 'work' ? 'Work photograph uploaded and added.' : 'Photo / logo uploaded and saved.');
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleMove = async (id: string, dir: 'up' | 'down') => {
    if (busy || !canPublish) return;
    const idx = connections.findIndex((c) => c.id === id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= connections.length) return;
    const reordered = [...connections];
    [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
    setConnections(reordered);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/connections/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: reordered.map((c) => c.id) }),
      });
      const json = await res.json();
      if (res.ok && json?.connections) {
        setConnections(json.connections);
        setNotice('Updated Featured Connections display order.');
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || busy || !canPublish) return;
    setBusy(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/connections/${selected.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to delete connection.');
      }
      const remaining = connections.filter((c) => c.id !== selected.id);
      setConnections(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      if (remaining.length === 0) setIsCreating(true);
      setNotice(`Removed "${selected.display_name}".`);
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  const linkedProjectTitle = projects.find((p) => p.id === linkedProjectId)?.title ?? null;

  return (
    <div className="space-y-6">
      <section className="bg-white border border-warm-grey/60 p-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze block mb-1">
            [ STROVYN COMMUNITY — PEOPLE BEHIND GREAT WORK ]
          </span>
          <h1 className="type-section-title text-2xl sm:text-3xl text-charcoal">
            Community Spotlight
          </h1>
          <p className="font-sans text-xs sm:text-sm text-charcoal/75 mt-1 max-w-2xl">
            Feature approved builders, craftspeople, professionals, and businesses on the homepage.
            Only published profiles with confirmation appear publicly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsCreating(true);
            setNotice(null);
            setErrorMsg(null);
          }}
          className="inline-flex items-center gap-2 bg-charcoal text-ivory hover:bg-brand-red px-4 py-2.5 font-mono text-xs uppercase tracking-wider cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Feature</span>
        </button>
      </section>

      {notice && (
        <div role="status" className="border border-emerald-300 bg-emerald-50 text-emerald-900 px-4 py-3 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="border border-red-300 bg-red-50 text-red-900 px-4 py-3 text-xs">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* List & Reordering */}
        <div className="lg:col-span-5 bg-white border border-warm-grey/60 divide-y divide-warm-grey/30">
          {connections.length === 0 ? (
            <div className="p-6 text-center text-xs text-warm-grey-dark">
              No Featured Connections yet. Click &ldquo;Add Connection&rdquo; to create your first draft.
            </div>
          ) : (
            connections.map((item, idx) => {
              const active = !isCreating && item.id === selectedId;
              return (
                <div
                  key={item.id}
                  className={`p-4 flex items-center justify-between gap-3 ${
                    active ? 'bg-ivory border-l-4 border-l-bronze' : 'hover:bg-ivory/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setSelectedId(item.id);
                      setNotice(null);
                      setErrorMsg(null);
                    }}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border ${
                          item.status === 'published'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : item.status === 'archived'
                              ? 'bg-stone-100 text-stone-700 border-stone-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="font-mono text-[10px] text-bronze uppercase">
                        {item.connection_type}
                      </span>
                    </div>
                    <p className="font-sans text-sm font-semibold text-charcoal truncate">
                      {item.display_name}
                    </p>
                  </button>

                  {canPublish && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={busy || idx === 0}
                        onClick={() => void handleMove(item.id, 'up')}
                        aria-label={`Move ${item.display_name} up`}
                        className="p-1.5 border border-warm-grey/50 bg-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy || idx === connections.length - 1}
                        onClick={() => void handleMove(item.id, 'down')}
                        aria-label={`Move ${item.display_name} down`}
                        className="p-1.5 border border-warm-grey/50 bg-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Editor */}
        <div className="lg:col-span-7 bg-white border border-warm-grey/60 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-grey/30 pb-4">
            <h2 className="font-serif text-xl text-charcoal">
              {isCreating ? 'New Featured Connection (Draft)' : selected?.display_name || 'Edit Connection'}
            </h2>
            {!isCreating && selected && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-charcoal text-xs font-mono uppercase tracking-wider hover:bg-charcoal hover:text-ivory cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Preview Card</span>
              </button>
            )}
          </div>

          {!isCreating && selected && (
            <div className="space-y-3">
              <div className="border border-warm-grey/40 bg-ivory/60 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {selected.image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selected.image_url}
                      alt={selected.display_name}
                      className="w-16 h-16 object-cover border border-warm-grey/50 bg-white"
                    />
                  ) : (
                    <div className="w-16 h-16 border border-dashed border-warm-grey flex items-center justify-center font-mono text-[10px] text-warm-grey-dark">
                      No Photo
                    </div>
                  )}
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal font-semibold">
                      Photo or Approved Company Logo
                    </p>
                    <p className="font-sans text-xs text-warm-grey-dark">
                      JPG, PNG, or WebP (max 10 MB).
                    </p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-charcoal bg-white text-charcoal font-mono text-[10px] uppercase tracking-wider hover:bg-charcoal hover:text-ivory cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Photo / Logo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(e) => void handleImageUpload(e.target.files?.[0] ?? null, 'profile')}
                  />
                </label>
              </div>

              <div className="border border-warm-grey/40 bg-ivory/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal font-semibold">
                      Work Photographs ({workImages.length}/6)
                    </p>
                    <p className="font-sans text-xs text-warm-grey-dark">
                      Optional project or craft photos displayed on the spotlight card.
                    </p>
                  </div>
                  {workImages.length < 6 && (
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-charcoal bg-white text-charcoal font-mono text-[10px] uppercase tracking-wider hover:bg-charcoal hover:text-ivory cursor-pointer">
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>Upload Work Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => void handleImageUpload(e.target.files?.[0] ?? null, 'work')}
                      />
                    </label>
                  )}
                </div>
                {workImages.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {workImages.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative group border border-warm-grey/50 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`Work photo ${idx + 1}`} className="w-full h-16 object-cover" />
                        <button
                          type="button"
                          onClick={() => setWorkImages((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label={`Remove work photo ${idx + 1}`}
                          className="absolute top-1 right-1 bg-black/75 text-white p-0.5 text-[10px] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Display Name *
                </span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Adelaide Heritage Builders"
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Connection Type *
                </span>
                <select
                  value={connectionType}
                  onChange={(e) => setConnectionType(e.target.value as ConnectionType)}
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-sm"
                >
                  {CONNECTION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                Relationship Description * (10–400 chars)
              </span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe how STROVYN collaborates with this person or company..."
                className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-sm"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Website URL (Optional)
                </span>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com.au"
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Social Link (Optional)
                </span>
                <input
                  type="url"
                  value={socialUrl}
                  onChange={(e) => setSocialUrl(e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Linked Project (Optional)
                </span>
                <select
                  value={linkedProjectId}
                  onChange={(e) => setLinkedProjectId(e.target.value)}
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Optional Publish Date
                </span>
                <input
                  type="datetime-local"
                  value={publishAt}
                  onChange={(e) => setPublishAt(e.target.value)}
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-xs font-mono"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                  Optional Unpublish Date
                </span>
                <input
                  type="datetime-local"
                  value={unpublishAt}
                  onChange={(e) => setUnpublishAt(e.target.value)}
                  className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-xs font-mono"
                />
              </label>
            </div>

            <label className="flex items-start gap-3 p-3.5 border border-bronze/40 bg-ivory/60 cursor-pointer">
              <input
                type="checkbox"
                checked={approvalConfirmed}
                onChange={(e) => setApprovalConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span className="font-sans text-xs text-charcoal leading-relaxed">
                I confirm the featured individual or organisation has approved their name,
                photograph/logo, and relationship description for public display.
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-warm-grey/30">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory font-mono text-xs uppercase tracking-wider hover:bg-bronze disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isCreating ? 'Create Draft' : 'Save Changes'}</span>
              </button>

              {!isCreating && selected && canPublish && (
                <div className="flex flex-wrap items-center gap-2">
                  {selected.status !== 'published' ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatusChange('published')}
                      className="px-4 py-2 bg-emerald-700 text-white font-mono text-[11px] uppercase tracking-wider hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                    >
                      Publish to Homepage
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatusChange('draft')}
                      className="px-4 py-2 border border-amber-500 bg-amber-50 text-amber-900 font-mono text-[11px] uppercase tracking-wider hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                    >
                      Unpublish (Draft)
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleStatusChange('archived')}
                    className="inline-flex items-center gap-1 px-3 py-2 border border-warm-grey text-charcoal font-mono text-[11px] uppercase tracking-wider hover:bg-ivory cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Archive</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete()}
                    className="inline-flex items-center gap-1 px-3 py-2 border border-red-300 bg-red-50 text-red-800 font-mono text-[11px] uppercase tracking-wider hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>
          </form>

          {!isCreating && auditEntries.length > 0 && (
            <div className="border-t border-warm-grey/30 pt-4 space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block">
                Audit History
              </span>
              <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                {auditEntries.map((ev) => (
                  <li key={ev.id} className="text-xs flex items-center justify-between gap-2 bg-ivory/60 px-3 py-1.5 border border-warm-grey/30">
                    <span>
                      <strong>{ev.actor_name}</strong> · {ev.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono text-[10px] text-warm-grey-dark">
                      {new Date(ev.created_at).toLocaleDateString('en-AU')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Preview Before Publishing Modal */}
      {previewOpen && selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview Featured Connection Card"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-ivory border border-warm-grey max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-warm-grey/40 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-bronze">
                Public Homepage Card Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                className="p-1 text-charcoal hover:text-brand-red cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <article className="bg-white border border-black/10 p-6 space-y-4">
              <div className="flex items-center gap-4">
                {selected.image_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={selected.image_url}
                    alt={displayName}
                    className="w-14 h-14 object-cover border border-black/10"
                  />
                ) : (
                  <div className="w-14 h-14 bg-ivory border border-black/10 flex items-center justify-center font-display text-xl text-charcoal">
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CC0000] block">
                    {connectionType}
                  </span>
                  <h3 className="font-serif text-lg text-charcoal">{displayName}</h3>
                </div>
              </div>
              <p className="font-sans text-sm text-charcoal/80 leading-relaxed">{description}</p>
              {workImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {workImages.slice(0, 6).map((wUrl, idx) => (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img key={`prev-work-${idx}`} src={wUrl} alt={`Work ${idx + 1}`} className="w-full h-14 object-cover border border-black/10" />
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/10 text-xs font-mono uppercase">
                <div className="flex flex-wrap items-center gap-3">
                  {websiteUrl && (
                    <span className="inline-flex items-center gap-1 text-charcoal">
                      Website <ExternalLink className="w-3 h-3" />
                    </span>
                  )}
                  {socialUrl && (
                    <span className="inline-flex items-center gap-1 text-charcoal">
                      Social <ExternalLink className="w-3 h-3" />
                    </span>
                  )}
                  {linkedProjectTitle && (
                    <Link href={`/projects`} className="text-bronze underline">
                      Project: {linkedProjectTitle}
                    </Link>
                  )}
                </div>
                {(websiteUrl || socialUrl || linkedProjectTitle) && (
                  <span className="inline-flex items-center gap-1 bg-charcoal text-ivory px-3 py-1.5 text-[10px]">
                    Explore Their Work <ExternalLink className="w-3 h-3" />
                  </span>
                )}
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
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

type WizardStep = 1 | 2 | 3 | 4;

const STEP_META: Array<{ step: WizardStep; title: string; subtitle: string }> = [
  { step: 1, title: 'Who are you featuring?', subtitle: 'Name, profession & short intro' },
  { step: 2, title: 'Show their work', subtitle: 'Cover photo & up to 6 work photos' },
  { step: 3, title: 'Optional links', subtitle: 'Website, social & related project' },
  { step: 4, title: 'Review and publish', subtitle: 'Exact homepage card & publish' },
];

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getFriendlyValidationError(
  displayName: string,
  description: string,
  websiteUrl: string,
  socialUrl: string
): string | null {
  if (displayName.trim().length < 2) {
    return 'Please enter a name or business name (at least 2 characters).';
  }
  if (description.trim().length < 10) {
    return 'Please write a short introduction of at least 10 characters.';
  }
  if (description.trim().length > 400) {
    return 'Please keep the short introduction under 400 characters.';
  }
  for (const [label, val] of [
    ['Website link', websiteUrl],
    ['Social profile link', socialUrl],
  ] as const) {
    const trimmed = val.trim();
    if (trimmed) {
      try {
        const u = new URL(trimmed);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          return `${label} must start with https:// or http://.`;
        }
      } catch {
        return `${label} does not look like a valid web address (e.g. https://example.com.au).`;
      }
    }
  }
  return null;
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
  const listSectionRef = useRef<HTMLDivElement | null>(null);
  const editorSectionRef = useRef<HTMLDivElement | null>(null);

  const [connections, setConnections] = useState<FeaturedConnectionRecord[]>(initialConnections);
  const [selectedId, setSelectedId] = useState<string | null>(initialConnections[0]?.id ?? null);
  const [isCreating, setIsCreating] = useState(initialConnections.length === 0);
  const [activeStep, setActiveStep] = useState<WizardStep>(1);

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

  const [coverDragActive, setCoverDragActive] = useState(false);
  const [workDragActive, setWorkDragActive] = useState(false);
  const [previewWorkIdx, setPreviewWorkIdx] = useState(0);

  const [busy, setBusy] = useState(false);
  const [uploadingKind, setUploadingKind] = useState<'profile' | 'work' | null>(null);
  const [auditEntries, setAuditEntries] = useState<FeaturedConnectionAuditEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selected = connections.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    setPreviewWorkIdx(0);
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

  const persistDraftOrChanges = async (
    nextWorkImages?: string[]
  ): Promise<FeaturedConnectionRecord | null> => {
    const validationErr = getFriendlyValidationError(
      displayName,
      description,
      websiteUrl,
      socialUrl
    );
    if (validationErr) {
      setErrorMsg(validationErr);
      return null;
    }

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
        work_images: nextWorkImages ?? workImages,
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
          throw new Error(json?.error?.message || json?.error || 'Could not create draft feature.');
        }
        const created = json.connection as FeaturedConnectionRecord;
        setConnections((prev) => [...prev, created]);
        setIsCreating(false);
        setSelectedId(created.id);
        setNotice(`Draft created for "${created.display_name}". You can now upload photos.`);
        router.refresh();
        return created;
      } else if (selected) {
        const res = await fetch(`/api/admin/connections/${selected.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Could not save changes.');
        }
        const updated = json.connection as FeaturedConnectionRecord;
        setConnections((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setNotice(`Saved draft changes for "${updated.display_name}".`);
        router.refresh();
        return updated;
      }
      return null;
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save right now.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    await persistDraftOrChanges();
  };

  const handleStepNext = async () => {
    setErrorMsg(null);
    if (activeStep === 1) {
      if (isCreating) {
        const created = await persistDraftOrChanges();
        if (!created) return;
      } else {
        const err = getFriendlyValidationError(displayName, description, websiteUrl, socialUrl);
        if (err) {
          setErrorMsg(err);
          return;
        }
      }
      setActiveStep(2);
      return;
    }
    if (activeStep < 4) {
      setActiveStep((s) => (s + 1) as WizardStep);
    }
  };

  const handleStatusChange = async (nextStatus: ConnectionStatus) => {
    if (!selected || busy) return;
    if (nextStatus === 'published' && !approvalConfirmed) {
      setErrorMsg('Please tick the approval confirmation box before publishing to the homepage.');
      return;
    }
    setBusy(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const saved = await (async () => {
        const res = await fetch(`/api/admin/connections/${selected.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            display_name: displayName.trim(),
            connection_type: connectionType,
            relationship_description: description.trim(),
            website_url: websiteUrl.trim() || null,
            social_url: socialUrl.trim() || null,
            work_images: workImages,
            linked_project_id: linkedProjectId || null,
            publish_at: publishAt ? new Date(publishAt).toISOString() : null,
            unpublish_at: unpublishAt ? new Date(unpublishAt).toISOString() : null,
            status: nextStatus,
            approval_confirmed: approvalConfirmed,
          }),
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to update status.');
        }
        return json.connection as FeaturedConnectionRecord;
      })();

      setConnections((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
      setNotice(
        nextStatus === 'published'
          ? `"${saved.display_name}" is now live on the homepage.`
          : nextStatus === 'draft'
            ? `"${saved.display_name}" was unpublished and moved back to Draft.`
            : `"${saved.display_name}" was archived.`
      );
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleImageUpload = async (files: FileList | File[] | null, kind: 'profile' | 'work') => {
    if (!files || files.length === 0 || !selected || uploadingKind) return;
    const fileArr = Array.from(files);
    const maxAllowed = kind === 'work' ? Math.max(0, 6 - workImages.length) : 1;
    if (kind === 'work' && maxAllowed === 0) {
      setErrorMsg('You already have 6 work photographs. Remove one before adding another.');
      return;
    }

    setUploadingKind(kind);
    setErrorMsg(null);
    setNotice(null);
    try {
      let latestRecord: FeaturedConnectionRecord | null = null;
      for (const file of fileArr.slice(0, maxAllowed)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('kind', kind);
        const res = await fetch(`/api/admin/connections/${selected.id}/image`, {
          method: 'POST',
          body: fd,
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Could not upload that photograph.');
        }
        latestRecord = json.connection as FeaturedConnectionRecord;
      }

      if (latestRecord) {
        setConnections((prev) => prev.map((c) => (c.id === latestRecord!.id ? latestRecord! : c)));
        setWorkImages(latestRecord.work_images ?? []);
        setNotice(
          kind === 'work'
            ? 'Work photograph added.'
            : 'Cover photograph uploaded and saved.'
        );
        router.refresh();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed. Please use JPG, PNG, or WebP under 10 MB.');
    } finally {
      setUploadingKind(null);
    }
  };

  const handleReorderWorkPhoto = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= workImages.length) return;
    const next = [...workImages];
    [next[idx], next[target]] = [next[target], next[idx]];
    setWorkImages(next);
    if (selected && !isCreating) {
      await persistDraftOrChanges(next);
    }
  };

  const handleRemoveWorkPhoto = async (idx: number) => {
    const next = workImages.filter((_, i) => i !== idx);
    setWorkImages(next);
    if (selected && !isCreating) {
      await persistDraftOrChanges(next);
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
        setNotice('Updated homepage display order.');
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
        throw new Error(json?.error?.message || json?.error || 'Unable to remove feature.');
      }
      const remaining = connections.filter((c) => c.id !== selected.id);
      setConnections(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      if (remaining.length === 0) setIsCreating(true);
      setActiveStep(1);
      setNotice(`Removed "${selected.display_name}".`);
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Remove failed.');
    } finally {
      setBusy(false);
    }
  };

  const linkedProject = projects.find((p) => p.id === linkedProjectId) ?? null;
  const publishedCount = connections.filter((c) => c.status === 'published').length;
  const draftCount = connections.filter((c) => c.status === 'draft').length;
  const previewHeroVisual = workImages[previewWorkIdx] ?? workImages[0] ?? selected?.image_url ?? null;

  return (
    <div className="space-y-6">
      {/* Header & Top Action Bar */}
      <section className="bg-white border border-warm-grey/60 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze block mb-1">
              [ ADMIN &rarr; COMMUNITY SPOTLIGHT ]
            </span>
            <h1 className="type-section-title text-2xl sm:text-3xl text-charcoal">
              Community Spotlight
            </h1>
            <p className="font-sans text-xs sm:text-sm text-charcoal/75 mt-1 max-w-2xl">
              Highlight builders, craftspeople, and creative professionals on the STROVYN homepage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/#featured-connections"
              target="_blank"
              title="Published entries with a Website URL also appear in the homepage company marquee"
              className="inline-flex items-center gap-1.5 border border-warm-grey bg-ivory hover:border-charcoal px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-wider text-charcoal transition-colors"
            >
              <span>View Homepage Section</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setIsCreating(true);
                setActiveStep(1);
                setNotice(null);
                setErrorMsg(null);
                editorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex items-center gap-2 bg-charcoal text-ivory hover:bg-brand-red px-4 py-2.5 font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Featured Person / Business</span>
            </button>
          </div>
        </div>

        {/* Three Required Quick-Workflow Sections */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-warm-grey/30">
          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
              setActiveStep(1);
              editorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="text-left p-3.5 border border-warm-grey/50 bg-ivory/60 hover:border-bronze transition-colors cursor-pointer"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-bronze block">
              01 · Create
            </span>
            <span className="font-sans text-sm font-semibold text-charcoal block mt-0.5">
              Add Featured Person / Business
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isCreating && connections[0]) {
                setIsCreating(false);
                setSelectedId(connections[0].id);
              }
              setActiveStep(2);
              editorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="text-left p-3.5 border border-warm-grey/50 bg-ivory/60 hover:border-bronze transition-colors cursor-pointer"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-bronze block">
              02 · Photography
            </span>
            <span className="font-sans text-sm font-semibold text-charcoal block mt-0.5">
              Add Their Work
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="text-left p-3.5 border border-warm-grey/50 bg-ivory/60 hover:border-bronze transition-colors cursor-pointer"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-bronze block">
              03 · Live ({publishedCount}) · Draft ({draftCount})
            </span>
            <span className="font-sans text-sm font-semibold text-charcoal block mt-0.5">
              Manage Published Features
            </span>
          </button>
        </div>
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
        {/* Left: Manage Published Features */}
        <div ref={listSectionRef} className="lg:col-span-5 bg-white border border-warm-grey/60">
          <div className="px-4 py-3.5 border-b border-warm-grey/40 bg-ivory/50 flex items-center justify-between gap-2">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-charcoal font-semibold">
              Manage Published Features ({connections.length})
            </h2>
            <span className="font-mono text-[10px] text-warm-grey-dark">
              {publishedCount} live
            </span>
          </div>

          <div className="divide-y divide-warm-grey/30">
            {connections.length === 0 ? (
              <div className="p-6 text-center text-xs text-warm-grey-dark">
                No Community Spotlight features yet. Use &ldquo;Add Featured Person / Business&rdquo; to create your first draft.
              </div>
            ) : (
              connections.map((item, idx) => {
                const active = !isCreating && item.id === selectedId;
                const isDemo = item.display_name.toUpperCase().includes('DEMO PROFILE');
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
                      className="text-left flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      {item.image_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.image_url}
                          alt={item.display_name}
                          className="w-11 h-11 object-cover border border-warm-grey/40 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 bg-ivory border border-warm-grey/40 flex items-center justify-center font-display text-sm text-charcoal shrink-0">
                          {item.display_name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border ${
                              item.status === 'published'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : item.status === 'archived'
                                  ? 'bg-stone-100 text-stone-700 border-stone-300'
                                  : 'bg-amber-50 text-amber-800 border-amber-300'
                            }`}
                          >
                            {item.status === 'published' ? 'Published' : item.status === 'archived' ? 'Archived' : 'Draft'}
                          </span>
                          <span className="font-mono text-[10px] text-bronze uppercase">
                            {item.connection_type}
                          </span>
                          {isDemo && (
                            <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-red-50 text-red-800 border border-red-200">
                              Demo
                            </span>
                          )}
                        </div>
                        <p className="font-sans text-sm font-semibold text-charcoal truncate">
                          {item.display_name}
                        </p>
                      </div>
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
        </div>

        {/* Right: 4-Step Guided Workflow */}
        <div ref={editorSectionRef} className="lg:col-span-7 bg-white border border-warm-grey/60 p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-grey/30 pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-bronze block">
                {isCreating ? 'New Feature Draft' : `Editing Feature`}
              </span>
              <h2 className="font-serif text-xl text-charcoal">
                {isCreating ? 'Add Featured Person / Business' : selected?.display_name || 'Edit Feature'}
              </h2>
            </div>
            {!isCreating && selected && (
              <span
                className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border ${
                  selected.status === 'published'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : selected.status === 'archived'
                      ? 'bg-stone-100 text-stone-700 border-stone-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}
              >
                {selected.status === 'published' ? 'Live on Homepage' : selected.status === 'archived' ? 'Archived' : 'Saved as Draft'}
              </span>
            )}
          </div>

          {/* Step Navigation Tabs */}
          <nav aria-label="Community Spotlight steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STEP_META.map((s) => {
              const isCurrent = activeStep === s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveStep(s.step)}
                  className={`p-2.5 text-left border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-charcoal bg-charcoal text-ivory'
                      : 'border-warm-grey/50 bg-ivory/50 text-charcoal hover:border-bronze'
                  }`}
                >
                  <span className={`font-mono text-[9px] uppercase tracking-wider block ${isCurrent ? 'text-ivory/80' : 'text-bronze'}`}>
                    Step {s.step}
                  </span>
                  <span className="font-sans text-xs font-semibold block truncate mt-0.5">
                    {s.title}
                  </span>
                </button>
              );
            })}
          </nav>

          <form onSubmit={handleSaveSubmit} className="space-y-5">
            {/* STEP 1 — Who are you featuring? */}
            {activeStep === 1 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-sans text-base font-semibold text-charcoal">
                    Step 1 &mdash; Who are you featuring?
                  </h3>
                  <p className="font-sans text-xs text-warm-grey-dark mt-0.5">
                    Enter their name, profession or business type, and a short introduction for homeowners.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                      Person or Business Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Adelaide Heritage Joinery"
                      className="w-full border border-warm-grey/60 bg-ivory px-3 py-2.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                      Profession or Business Type *
                    </span>
                    <select
                      value={connectionType}
                      onChange={(e) => setConnectionType(e.target.value as ConnectionType)}
                      className="w-full border border-warm-grey/60 bg-ivory px-3 py-2.5 text-sm"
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
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark">
                      Short Introduction * (10&ndash;400 characters)
                    </span>
                    <span className="font-mono text-[10px] text-warm-grey-dark">
                      {description.trim().length}/400
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share what they specialise in and how their craft complements STROVYN projects..."
                    className="w-full border border-warm-grey/60 bg-ivory px-3 py-2.5 text-sm"
                  />
                </label>
              </div>
            )}

            {/* STEP 2 — Show their work */}
            {activeStep === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-sans text-base font-semibold text-charcoal">
                    Step 2 &mdash; Show their work
                  </h3>
                  <p className="font-sans text-xs text-warm-grey-dark mt-0.5">
                    Upload a cover photograph and up to six work photographs. Drag and drop files or click to browse.
                  </p>
                </div>

                {isCreating || !selected ? (
                  <div className="border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-2">
                    <p className="font-semibold">Save Step 1 as a draft first to enable photo uploads.</p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void persistDraftOrChanges()}
                      className="px-4 py-2 bg-charcoal text-ivory font-mono text-[11px] uppercase tracking-wider cursor-pointer"
                    >
                      Save Draft &amp; Enable Uploads
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Cover / Profile Photo Dropzone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setCoverDragActive(true);
                      }}
                      onDragLeave={() => setCoverDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setCoverDragActive(false);
                        void handleImageUpload(e.dataTransfer.files, 'profile');
                      }}
                      className={`border-2 border-dashed p-4 flex flex-wrap items-center justify-between gap-4 transition-colors ${
                        coverDragActive
                          ? 'border-bronze bg-ivory'
                          : 'border-warm-grey/60 bg-ivory/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {selected.image_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={selected.image_url}
                            alt={selected.display_name}
                            className="w-16 h-16 object-cover border border-warm-grey/50 bg-white"
                          />
                        ) : (
                          <div className="w-16 h-16 border border-warm-grey/50 bg-white flex items-center justify-center text-warm-grey-dark">
                            <ImagePlus className="w-5 h-5" aria-hidden="true" />
                          </div>
                        )}
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal font-semibold">
                            Cover / Profile Photograph
                          </p>
                          <p className="font-sans text-xs text-warm-grey-dark">
                            Drag &amp; drop a JPG, PNG, or WebP photo here (max 10 MB).
                          </p>
                        </div>
                      </div>
                      <label className="inline-flex items-center gap-2 px-4 py-2 border border-charcoal bg-white text-charcoal font-mono text-[10px] uppercase tracking-wider hover:bg-charcoal hover:text-ivory cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{uploadingKind === 'profile' ? 'Uploading...' : 'Upload Cover Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          disabled={Boolean(uploadingKind)}
                          onChange={(e) => void handleImageUpload(e.target.files, 'profile')}
                        />
                      </label>
                    </div>

                    {/* Work Photos (up to 6) Dropzone + Reorder */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setWorkDragActive(true);
                      }}
                      onDragLeave={() => setWorkDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setWorkDragActive(false);
                        void handleImageUpload(e.dataTransfer.files, 'work');
                      }}
                      className={`border-2 border-dashed p-4 space-y-4 transition-colors ${
                        workDragActive
                          ? 'border-bronze bg-ivory'
                          : 'border-warm-grey/60 bg-ivory/30'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal font-semibold">
                            Work Photographs ({workImages.length} of 6 uploaded)
                          </p>
                          <p className="font-sans text-xs text-warm-grey-dark">
                            Drag &amp; drop up to 6 project photos, or reorder them with the arrows.
                          </p>
                        </div>
                        {workImages.length < 6 && (
                          <label className="inline-flex items-center gap-2 px-4 py-2 border border-charcoal bg-white text-charcoal font-mono text-[10px] uppercase tracking-wider hover:bg-charcoal hover:text-ivory cursor-pointer">
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{uploadingKind === 'work' ? 'Uploading...' : 'Upload Work Photos'}</span>
                            <input
                              type="file"
                              multiple
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              disabled={Boolean(uploadingKind)}
                              onChange={(e) => void handleImageUpload(e.target.files, 'work')}
                            />
                          </label>
                        )}
                      </div>

                      {workImages.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {workImages.map((url, idx) => (
                            <div key={`${url}-${idx}`} className="border border-warm-grey/50 bg-white p-2 space-y-2">
                              <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={url}
                                  alt={`Work photograph ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute top-1.5 left-1.5 bg-charcoal/85 text-white font-mono text-[9px] px-1.5 py-0.5">
                                  #{idx + 1}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={busy || idx === 0}
                                    onClick={() => void handleReorderWorkPhoto(idx, -1)}
                                    aria-label={`Move work photo ${idx + 1} earlier`}
                                    className="p-1 border border-warm-grey/50 bg-ivory disabled:opacity-30 cursor-pointer"
                                  >
                                    <ArrowLeft className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy || idx === workImages.length - 1}
                                    onClick={() => void handleReorderWorkPhoto(idx, 1)}
                                    aria-label={`Move work photo ${idx + 1} later`}
                                    className="p-1 border border-warm-grey/50 bg-ivory disabled:opacity-30 cursor-pointer"
                                  >
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleRemoveWorkPhoto(idx)}
                                  aria-label={`Remove work photo ${idx + 1}`}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono uppercase text-red-700 hover:bg-red-50 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* STEP 3 — Optional links */}
            {activeStep === 3 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-sans text-base font-semibold text-charcoal">
                    Step 3 &mdash; Optional links
                  </h3>
                  <p className="font-sans text-xs text-warm-grey-dark mt-0.5">
                    Add an approved website, social profile, or link to a completed STROVYN project.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                      Website Link (Optional)
                    </span>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://example.com.au"
                      className="w-full border border-warm-grey/60 bg-ivory px-3 py-2.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                      Social Profile Link (Optional)
                    </span>
                    <input
                      type="url"
                      value={socialUrl}
                      onChange={(e) => setSocialUrl(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className="w-full border border-warm-grey/60 bg-ivory px-3 py-2.5 text-sm"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                      Related STROVYN Project (Optional)
                    </span>
                    <select
                      value={linkedProjectId}
                      onChange={(e) => setLinkedProjectId(e.target.value)}
                      className="w-full border border-warm-grey/60 bg-ivory px-3 py-2.5 text-sm"
                    >
                      <option value="">No linked project</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-warm-grey/30">
                  <label className="block">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                      Schedule Publish Date (Optional)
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
                      Schedule Unpublish Date (Optional)
                    </span>
                    <input
                      type="datetime-local"
                      value={unpublishAt}
                      onChange={(e) => setUnpublishAt(e.target.value)}
                      className="w-full border border-warm-grey/60 bg-ivory px-3 py-2 text-xs font-mono"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* STEP 4 — Review and publish */}
            {activeStep === 4 && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-sans text-base font-semibold text-charcoal">
                    Step 4 &mdash; Review and publish
                  </h3>
                  <p className="font-sans text-xs text-warm-grey-dark mt-0.5">
                    Preview how this feature will appear inside the homepage Community Spotlight carousel.
                  </p>
                </div>

                {/* Exact Homepage Carousel Card Preview */}
                <div
                  data-testid="cms-spotlight-preview"
                  className="bg-white border border-black/15 overflow-hidden shadow-xs"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="md:col-span-5 relative aspect-[4/3] md:aspect-auto md:min-h-[260px] bg-[#ECE8E1] overflow-hidden border-b md:border-b-0 md:border-r border-black/10">
                      {previewHeroVisual ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={previewHeroVisual}
                          alt={displayName || 'Preview'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                          <span className="font-display text-4xl text-charcoal/25 uppercase">
                            {(displayName || 'ST').slice(0, 2)}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-warm-grey-dark mt-2">
                            {connectionType}
                          </span>
                        </div>
                      )}
                      <span className="absolute bottom-3 left-3 bg-charcoal/85 text-white font-mono text-[9px] uppercase tracking-widest px-2 py-1">
                        {connectionType}
                      </span>
                    </div>

                    <div className="md:col-span-7 p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          {selected?.image_url ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={selected.image_url}
                              alt={displayName}
                              className="w-12 h-12 object-cover border border-black/10 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-ivory border border-black/10 flex items-center justify-center font-display text-base text-charcoal shrink-0">
                              {(displayName || 'ST').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#CC0000] block">
                              {connectionType}
                            </span>
                            <h4 className="font-display text-xl uppercase tracking-tight text-charcoal leading-tight">
                              {displayName || 'Featured Name'}
                            </h4>
                          </div>
                        </div>

                        <p className="font-sans text-xs sm:text-sm text-charcoal/80 leading-relaxed">
                          {description || 'Your short introduction will appear here.'}
                        </p>

                        {workImages.length > 0 && (
                          <div className="grid grid-cols-6 gap-1.5 pt-1">
                            {workImages.slice(0, 6).map((wUrl, idx) => (
                              <button
                                key={`prev-w-${idx}`}
                                type="button"
                                onClick={() => setPreviewWorkIdx(idx)}
                                className={`h-10 overflow-hidden border cursor-pointer ${
                                  idx === previewWorkIdx ? 'border-[#CC0000]' : 'border-black/15 opacity-80'
                                }`}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={wUrl} alt={`Work ${idx + 1}`} className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase">
                        <div className="flex flex-wrap items-center gap-3 text-charcoal/80">
                          {websiteUrl && (
                            <span className="inline-flex items-center gap-1">
                              Website <ExternalLink className="w-3 h-3" />
                            </span>
                          )}
                          {socialUrl && (
                            <span className="inline-flex items-center gap-1">
                              Social <ExternalLink className="w-3 h-3" />
                            </span>
                          )}
                          {linkedProject && (
                            <span>Project: {linkedProject.title}</span>
                          )}
                        </div>
                        {(websiteUrl || socialUrl || linkedProject) && (
                          <span className="inline-flex items-center gap-1 bg-charcoal text-ivory px-3 py-1.5">
                            Explore Their Work <ArrowUpRight className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Approval Confirmation */}
                <label className="flex items-start gap-3 p-3.5 border border-bronze/40 bg-ivory/60 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={approvalConfirmed}
                    onChange={(e) => setApprovalConfirmed(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="font-sans text-xs text-charcoal leading-relaxed">
                    I confirm the featured person or business has approved their name, photographs,
                    and introduction for public display on STROVYN.
                  </span>
                </label>

                {!canPublish && (
                  <p className="font-sans text-xs text-amber-900 bg-amber-50 border border-amber-300 px-3.5 py-2.5">
                    Your staff role can create and edit drafts. A Publisher or Administrator must
                    approve and publish features to the live homepage.
                  </p>
                )}
              </div>
            )}

            {/* Footer Action Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-warm-grey/30">
              <div className="flex items-center gap-2">
                {activeStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveStep((s) => (s - 1) as WizardStep)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-warm-grey text-charcoal font-mono text-xs uppercase tracking-wider hover:bg-ivory cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal text-ivory font-mono text-xs uppercase tracking-wider hover:bg-bronze disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isCreating ? 'Save Draft' : 'Save Draft'}</span>
                </button>
                {activeStep < 4 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleStepNext()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-charcoal text-charcoal font-mono text-xs uppercase tracking-wider hover:bg-charcoal hover:text-ivory cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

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
                      Unpublish (Move to Draft)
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
                Recent Activity
              </span>
              <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                {auditEntries.map((ev) => (
                  <li key={ev.id} className="text-xs flex items-center justify-between gap-2 bg-ivory/60 px-3 py-1.5 border border-warm-grey/30">
                    <span>
                      <strong>{ev.actor_name}</strong> &middot; {ev.action.replace(/_/g, ' ')}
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
    </div>
  );
}

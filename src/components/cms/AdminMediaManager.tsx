'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Eye,
  FolderKanban,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

export type MediaCategory =
  | 'projects'
  | 'before_after'
  | 'homepage'
  | 'services'
  | 'articles'
  | 'unassigned';

export type MediaUsageStatus = 'Published' | 'Draft' | 'Unassigned';

export interface MediaLibraryItem {
  id: string;
  friendlyName: string;
  category: MediaCategory;
  assignedLocation: string;
  relatedEntityTitle: string;
  uploadedAt: string;
  usageStatus: MediaUsageStatus;
  thumbnailUrl: string;
  altText: string;
  editHref?: string;
  projectId?: string;
  projectSlug?: string;
  projectUpdatedAt?: string;
  projectVisibilityStatus?: string;
  imageId?: string;
  imageRole?: 'cover' | 'hero' | 'gallery' | 'before' | 'after' | 'detail';
  pairKey?: string | null;
  sortOrder?: number;
  isCover?: boolean;
}

export interface ProjectOption {
  id: string;
  slug: string;
  title: string;
  heroImage: string;
  galleryCount: number;
  visibilityStatus: string;
  updatedAt: string;
}

const CATEGORY_TABS: Array<{ id: 'all' | MediaCategory; label: string }> = [
  { id: 'all', label: 'All Media' },
  { id: 'projects', label: 'Projects' },
  { id: 'before_after', label: 'Before & After' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'services', label: 'Services' },
  { id: 'articles', label: 'Articles' },
  { id: 'unassigned', label: 'Unassigned' },
];

type WizardDestination = 'project' | 'before_after' | 'homepage' | 'article';

export function AdminMediaManager({
  initialItems,
  projects,
  canPublish,
}: {
  initialItems: MediaLibraryItem[];
  projects: ProjectOption[];
  canPublish: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<MediaLibraryItem[]>(initialItems);
  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const [activeTab, setActiveTab] = useState<'all' | MediaCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MediaUsageStatus>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'location'>('newest');
  const [selectedItem, setSelectedItem] = useState<MediaLibraryItem | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pairKeyInput, setPairKeyInput] = useState('main-transformation');

  // Guided Upload Wizard State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [destination, setDestination] = useState<WizardDestination>('project');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string>(projects[0]?.slug || '');
  const [projectSlot, setProjectSlot] = useState<'hero' | 'gallery'>('gallery');
  const [beforeAfterRole, setBeforeAfterRole] = useState<'before' | 'after'>('before');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string>('');
  const [friendlyCaption, setFriendlyCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (statusFilter !== 'all' && item.usageStatus !== statusFilter) return false;
      if (q) {
        const hay = `${item.friendlyName} ${item.assignedLocation} ${item.relatedEntityTitle} ${item.altText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.friendlyName.localeCompare(b.friendlyName);
      if (sortBy === 'location') return a.assignedLocation.localeCompare(b.assignedLocation);
      return b.uploadedAt.localeCompare(a.uploadedAt);
    });
  }, [items, activeTab, statusFilter, searchQuery, sortBy]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const tab of CATEGORY_TABS) {
      if (tab.id !== 'all') {
        map[tab.id] = items.filter((i) => i.category === tab.id).length;
      }
    }
    return map;
  }, [items]);

  const handleFilePick = (file: File | null) => {
    setUploadError(null);
    if (!file) {
      setUploadFile(null);
      setUploadPreviewUrl('');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a JPG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Photograph must be under 10 MB.');
      return;
    }
    setUploadFile(file);
    setUploadPreviewUrl(URL.createObjectURL(file));
    if (!friendlyCaption) {
      setFriendlyCaption(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    }
  };

  const resetWizard = () => {
    setWizardStep(1);
    setUploadFile(null);
    setUploadPreviewUrl('');
    setFriendlyCaption('');
    setAltText('');
    setUploadError(null);
  };

  const handleWizardUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) return;
    setUploadError(null);
    setUploadNotice(null);

    if (!uploadFile) {
      setUploadError('Please select a photograph to upload.');
      return;
    }
    if (altText.trim().length < 5) {
      setUploadError('Please enter brief descriptive alt text (at least 5 characters) for accessibility.');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);

      if (destination === 'project' || destination === 'before_after') {
        const targetProject = projects.find((p) => p.slug === selectedProjectSlug);
        if (!targetProject) {
          throw new Error('Please select a target project.');
        }

        const roleToSend =
          destination === 'before_after'
            ? beforeAfterRole
            : projectSlot === 'hero'
              ? 'hero'
              : 'gallery';

        formData.append('imageRole', roleToSend);
        formData.append('altText', altText.trim());
        if (friendlyCaption.trim()) {
          formData.append('caption', friendlyCaption.trim());
        }
        if (destination === 'project' && projectSlot === 'hero') {
          formData.append('setAsCover', 'true');
        }
        if (destination === 'before_after') {
          formData.append('pairKey', pairKeyInput.trim() || 'main-transformation');
        }

        const res = await fetch(`/api/admin/projects/${targetProject.id}/images`, {
          method: 'POST',
          body: formData,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to upload photograph.');
        }

        const uploadedImg = json.image;
        const isCover = Boolean(destination === 'project' && projectSlot === 'hero');
        const newItem: MediaLibraryItem = {
          id: uploadedImg?.id || `uploaded-${Date.now()}`,
          friendlyName: friendlyCaption.trim() || `${targetProject.title} Photo`,
          category: destination === 'before_after' ? 'before_after' : 'projects',
          assignedLocation: `Projects → ${targetProject.title}${isCover ? ' (Cover)' : ` (${roleToSend})`}`,
          relatedEntityTitle: targetProject.title,
          uploadedAt: new Date().toISOString().slice(0, 10),
          usageStatus: targetProject.visibilityStatus === 'published' ? 'Published' : 'Draft',
          thumbnailUrl: uploadedImg?.image_url || uploadPreviewUrl,
          altText: altText.trim(),
          editHref: `/admin/projects/${targetProject.id}`,
          projectId: targetProject.id,
          projectSlug: targetProject.slug,
          projectUpdatedAt: json.project?.updated_at || targetProject.updatedAt,
          projectVisibilityStatus: targetProject.visibilityStatus,
          imageId: uploadedImg?.id,
          imageRole: roleToSend,
          pairKey: destination === 'before_after' ? pairKeyInput.trim() || 'main-transformation' : null,
          sortOrder: uploadedImg?.sort_order ?? targetProject.galleryCount,
          isCover,
        };
        setItems((prev) => [newItem, ...prev]);
        setUploadNotice(
          `Photograph saved to "${targetProject.title}" (${roleToSend}${isCover ? ', set as cover' : ''}).`
        );
        router.refresh();
      } else {
        // Article / Homepage staged media upload
        formData.append('altText', altText.trim());
        const res = await fetch('/api/admin/insights/media', { method: 'POST', body: formData });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to upload photograph.');
        }

        const destLabel =
          destination === 'homepage' ? 'Homepage Showcase' : 'Editorial Article Media';
        const newItem: MediaLibraryItem = {
          id: `media-${Date.now()}`,
          friendlyName: friendlyCaption.trim() || 'Uploaded Photograph',
          category: destination === 'homepage' ? 'homepage' : 'articles',
          assignedLocation: destLabel,
          relatedEntityTitle: destLabel,
          uploadedAt: new Date().toISOString().slice(0, 10),
          usageStatus: 'Draft',
          thumbnailUrl: json.asset?.previewUrl || uploadPreviewUrl,
          altText: altText.trim(),
          editHref: destination === 'article' ? '/admin/insights' : undefined,
        };
        setItems((prev) => [newItem, ...prev]);
        setUploadNotice(`Photograph uploaded to ${destLabel}.`);
      }

      setWizardOpen(false);
      resetWizard();
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const buildProjectImagesBatch = (projectId: string, overrideFn?: (list: MediaLibraryItem[]) => MediaLibraryItem[]) => {
    const projectItems = items
      .filter((i) => i.projectId === projectId && i.imageId)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const finalItems = overrideFn ? overrideFn(projectItems) : projectItems;
    return finalItems.map((i, idx) => ({
      id: i.imageId!,
      image_role: i.imageRole ?? 'gallery',
      alt_text: i.altText || null,
      caption: i.friendlyName || null,
      pair_key: i.pairKey ?? null,
      sort_order: idx,
    }));
  };

  const handleSetCover = async (item: MediaLibraryItem) => {
    if (!item.projectId || !item.projectUpdatedAt || actionBusy) return;
    setActionBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/projects/${item.projectId}/images`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expected_updated_at: item.projectUpdatedAt,
          coverImageUrl: item.thumbnailUrl,
          images: buildProjectImagesBatch(item.projectId),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to set cover image.');
      }
      const nextUpdatedAt = json.project?.updated_at || item.projectUpdatedAt;
      setItems((prev) =>
        prev.map((i) =>
          i.projectId === item.projectId
            ? {
                ...i,
                isCover: i.id === item.id,
                projectUpdatedAt: nextUpdatedAt,
              }
            : i
        )
      );
      setSelectedItem((prev) => (prev ? { ...prev, isCover: true, projectUpdatedAt: nextUpdatedAt } : null));
      setUploadNotice(`Updated cover image for "${item.relatedEntityTitle}".`);
      router.refresh();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to set cover image.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReorderImage = async (item: MediaLibraryItem, direction: 'up' | 'down') => {
    if (!item.projectId || !item.projectUpdatedAt || actionBusy) return;
    const projectItems = items
      .filter((i) => i.projectId === item.projectId && i.imageId)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const idx = projectItems.findIndex((i) => i.id === item.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= projectItems.length) return;

    const reordered = [...projectItems];
    [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];

    setActionBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/projects/${item.projectId}/images`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expected_updated_at: item.projectUpdatedAt,
          images: buildProjectImagesBatch(item.projectId, () => reordered),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to reorder gallery.');
      }
      const nextUpdatedAt = json.project?.updated_at || item.projectUpdatedAt;
      const orderMap = new Map(reordered.map((r, orderIdx) => [r.id, orderIdx]));
      setItems((prev) =>
        prev.map((i) =>
          i.projectId === item.projectId
            ? {
                ...i,
                sortOrder: orderMap.get(i.id) ?? i.sortOrder,
                projectUpdatedAt: nextUpdatedAt,
              }
            : i
        )
      );
      setSelectedItem((prev) =>
        prev ? { ...prev, sortOrder: orderMap.get(prev.id) ?? prev.sortOrder, projectUpdatedAt: nextUpdatedAt } : null
      );
      setUploadNotice(`Updated gallery ordering for "${item.relatedEntityTitle}".`);
      router.refresh();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to reorder gallery.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteImage = async (item: MediaLibraryItem) => {
    if (!item.projectId || !item.imageId || !item.projectUpdatedAt || actionBusy) return;
    setActionBusy(true);
    setActionError(null);
    try {
      const params = new URLSearchParams({
        imageId: item.imageId,
        expected_updated_at: item.projectUpdatedAt,
      });
      const res = await fetch(`/api/admin/projects/${item.projectId}/images?${params.toString()}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to delete photograph.');
      }
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setSelectedItem(null);
      setUploadNotice(`Removed "${item.friendlyName}" from "${item.relatedEntityTitle}".`);
      router.refresh();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete photograph.');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Action */}
      <section className="bg-white border border-warm-grey/60 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bronze block mb-1">
              [ MEDIA MANAGER ]
            </span>
            <h1 className="type-section-title text-2xl sm:text-3xl text-charcoal">
              Photographs &amp; Visual Assets
            </h1>
            <p className="font-sans text-xs sm:text-sm text-charcoal/75 mt-1 max-w-2xl">
              Browse website photography by destination, inspect where each image appears, and add
              new photographs using the guided upload wizard.
            </p>
          </div>
          {canPublish && (
            <button
              type="button"
              onClick={() => {
                resetWizard();
                setWizardOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-charcoal text-ivory hover:bg-brand-red px-4 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Photographs</span>
            </button>
          )}
        </div>

        {uploadNotice && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 border border-bronze/50 bg-ivory-light px-4 py-2.5 text-xs font-sans text-charcoal"
          >
            <CheckCircle2 className="w-4 h-4 text-bronze shrink-0" aria-hidden="true" />
            <span>{uploadNotice}</span>
          </div>
        )}
      </section>

      {/* Photography Quality & Aspect Ratio Guidance */}
      <div className="bg-ivory-light border border-warm-grey/50 px-4 py-3 text-xs font-sans text-charcoal/80 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="font-mono text-[10px] uppercase tracking-wider text-charcoal">
            Recommended Sizes:
          </strong>{' '}
          Hero / Banners <strong>1920×1080 (16:9)</strong> &middot; Service &amp; Project Cards{' '}
          <strong>1200×800 (3:2)</strong> &middot; Community Portraits/Logos{' '}
          <strong>800×800 (1:1)</strong>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark">
          Originals preserved (max 10 MB) &middot; AVIF/WebP auto-served
        </span>
      </div>

      {/* Category Navigation Tabs */}
      <nav
        aria-label="Media categories"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 border font-mono text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-charcoal text-ivory border-charcoal'
                  : 'bg-white text-charcoal/75 border-warm-grey/60 hover:border-charcoal'
              }`}
            >
              {tab.label} ({counts[tab.id] ?? 0})
            </button>
          );
        })}
      </nav>

      {/* Search, Filter & Sort Controls */}
      <section className="bg-white border border-warm-grey/60 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="w-4 h-4 text-warm-grey-dark absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by photo name, project, or page..."
            aria-label="Search media library"
            className="w-full pl-9 pr-3 py-2 bg-ivory-light border border-warm-grey/60 text-xs font-sans text-charcoal focus:outline-none focus:border-charcoal"
          />
        </div>

        <select
          aria-label="Filter by usage status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | MediaUsageStatus)}
          className="bg-ivory-light border border-warm-grey/60 px-3 py-2 text-xs font-mono uppercase text-charcoal"
        >
          <option value="all">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
          <option value="Unassigned">Unassigned</option>
        </select>

        <select
          aria-label="Sort photographs"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'name' | 'location')}
          className="bg-ivory-light border border-warm-grey/60 px-3 py-2 text-xs font-mono uppercase text-charcoal"
        >
          <option value="newest">Newest First</option>
          <option value="name">Name (A–Z)</option>
          <option value="location">Location</option>
        </select>
      </section>

      {/* Media Grid */}
      {filteredItems.length === 0 ? (
        <section className="bg-white border border-warm-grey/60 p-10 text-center">
          <ImageIcon className="w-8 h-8 text-warm-grey-dark mx-auto mb-3" aria-hidden="true" />
          <p className="font-sans text-sm text-charcoal font-medium">
            No photographs match your current filter.
          </p>
          <p className="font-sans text-xs text-warm-grey-dark mt-1">
            Try clearing your search or switching to &ldquo;All Media&rdquo;.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-warm-grey/60 flex flex-col overflow-hidden hover:border-charcoal/50 transition-colors"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="relative w-full aspect-[4/3] bg-ivory-light overflow-hidden cursor-pointer group"
                aria-label={`Preview ${item.friendlyName}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnailUrl}
                  alt={item.altText}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-white/90 border border-warm-grey/40 font-mono text-[10px] uppercase tracking-wider text-charcoal">
                  {item.usageStatus}
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h2 className="font-sans text-sm font-semibold text-charcoal line-clamp-1">
                    {item.friendlyName}
                  </h2>
                  <p className="font-mono text-[11px] text-bronze mt-0.5 line-clamp-1">
                    {item.assignedLocation}
                  </p>
                  <p className="font-sans text-xs text-charcoal/70 mt-1 line-clamp-1">
                    Related: {item.relatedEntityTitle}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-warm-grey/25 text-[11px] font-mono text-warm-grey-dark">
                  <span>{item.uploadedAt}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex items-center gap-1 text-charcoal hover:text-brand-red cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    {item.editHref && (
                      <Link
                        href={item.editHref}
                        className="text-bronze hover:underline"
                      >
                        Manage
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Preview Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${selectedItem.friendlyName}`}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-warm-grey max-w-2xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-warm-grey/40">
              <h3 className="font-sans text-sm font-semibold text-charcoal">
                {selectedItem.friendlyName}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close preview"
                className="p-1 text-charcoal hover:text-brand-red cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-ivory-light max-h-[60vh] overflow-hidden flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedItem.thumbnailUrl}
                alt={selectedItem.altText}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 space-y-2 text-xs font-sans text-charcoal">
              <p>
                <span className="font-mono uppercase text-warm-grey-dark mr-2">Location:</span>
                {selectedItem.assignedLocation}
              </p>
              <p>
                <span className="font-mono uppercase text-warm-grey-dark mr-2">Related:</span>
                {selectedItem.relatedEntityTitle}
              </p>
              <p>
                <span className="font-mono uppercase text-warm-grey-dark mr-2">Alt Text:</span>
                {selectedItem.altText}
              </p>
              <p>
                <span className="font-mono uppercase text-warm-grey-dark mr-2">Status:</span>
                {selectedItem.usageStatus} &middot; {selectedItem.uploadedAt}
              </p>

              {actionError && (
                <div role="alert" className="border border-red-300 bg-red-50 text-red-900 px-3 py-2 text-xs">
                  {actionError}
                </div>
              )}

              {selectedItem.projectId && selectedItem.imageId && (
                <div className="pt-3 border-t border-warm-grey/40 flex flex-wrap items-center gap-2">
                  {!selectedItem.isCover && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleSetCover(selectedItem)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-charcoal bg-charcoal text-ivory font-mono text-[10px] uppercase tracking-wider hover:bg-bronze disabled:opacity-50 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Set as Cover</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleReorderImage(selectedItem, 'up')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-warm-grey bg-ivory text-charcoal font-mono text-[10px] uppercase tracking-wider hover:border-charcoal disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Move Up</span>
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleReorderImage(selectedItem, 'down')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-warm-grey bg-ivory text-charcoal font-mono text-[10px] uppercase tracking-wider hover:border-charcoal disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Move Down</span>
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleDeleteImage(selectedItem)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-300 bg-red-50 text-red-800 font-mono text-[10px] uppercase tracking-wider hover:bg-red-100 disabled:opacity-50 cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete Photo</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Guided Upload Wizard Modal */}
      {wizardOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Guided Photograph Upload Wizard"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-warm-grey max-w-xl w-full p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-warm-grey/40 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-bronze block">
                  Step {wizardStep} of 3
                </span>
                <h2 className="font-sans text-lg font-semibold text-charcoal">
                  {wizardStep === 1
                    ? 'Where would you like to add photographs?'
                    : wizardStep === 2
                      ? 'Choose Target Page or Project'
                      : 'Upload, Preview & Describe'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWizardOpen(false)}
                aria-label="Close upload wizard"
                className="p-1 text-charcoal hover:text-brand-red cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {wizardStep === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'project' as const,
                    title: 'Project Gallery',
                    desc: 'Update a completed residential or commercial project.',
                    icon: FolderKanban,
                  },
                  {
                    id: 'before_after' as const,
                    title: 'Before & After',
                    desc: 'Add a preparation or completed transformation photo.',
                    icon: Sparkles,
                  },
                  {
                    id: 'homepage' as const,
                    title: 'Homepage Showcase',
                    desc: 'Stage imagery for homepage featured sections.',
                    icon: ImageIcon,
                  },
                  {
                    id: 'article' as const,
                    title: 'Editorial Article',
                    desc: 'Stage photography for Insights articles.',
                    icon: Upload,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const selected = destination === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDestination(opt.id)}
                      className={`text-left p-4 border transition-colors cursor-pointer ${
                        selected
                          ? 'border-charcoal bg-ivory-light'
                          : 'border-warm-grey/60 hover:border-charcoal/50'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-bronze mb-2" aria-hidden="true" />
                      <p className="font-sans text-sm font-semibold text-charcoal">{opt.title}</p>
                      <p className="font-sans text-xs text-warm-grey-dark mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                {destination === 'project' && (
                  <>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1.5">
                        Select Project
                      </span>
                      <select
                        value={selectedProjectSlug}
                        onChange={(e) => setSelectedProjectSlug(e.target.value)}
                        className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm font-sans text-charcoal"
                      >
                        {projects.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1.5">
                        Image Purpose
                      </span>
                      <select
                        value={projectSlot}
                        onChange={(e) => setProjectSlot(e.target.value as 'hero' | 'gallery')}
                        className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm font-sans text-charcoal"
                      >
                        <option value="hero">Lead / Cover Photograph</option>
                        <option value="gallery">Project Gallery Photograph</option>
                      </select>
                    </label>
                  </>
                )}

                {destination === 'before_after' && (
                  <div className="space-y-4">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1.5">
                        Target Project
                      </span>
                      <select
                        value={selectedProjectSlug}
                        onChange={(e) => setSelectedProjectSlug(e.target.value)}
                        className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm font-sans text-charcoal"
                      >
                        {projects.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1.5">
                        Transformation Stage
                      </span>
                      <select
                        value={beforeAfterRole}
                        onChange={(e) => setBeforeAfterRole(e.target.value as 'before' | 'after')}
                        className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm font-sans text-charcoal"
                      >
                        <option value="before">Before STROVYN (Preparation)</option>
                        <option value="after">After STROVYN (Finished Space)</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1.5">
                        Before/After Pair Key
                      </span>
                      <input
                        type="text"
                        value={pairKeyInput}
                        onChange={(e) => setPairKeyInput(e.target.value)}
                        placeholder="e.g. main-transformation"
                        className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm font-mono text-charcoal"
                      />
                    </label>
                  </div>
                )}

                {(destination === 'homepage' || destination === 'article') && (
                  <p className="font-sans text-sm text-charcoal/80 bg-ivory-light border border-warm-grey/40 p-4">
                    This photograph will be staged securely in the private editorial media library
                    so authorised publishers can place it into{' '}
                    {destination === 'homepage' ? 'homepage sections' : 'Insights articles'}.
                  </p>
                )}
              </div>
            )}

            {wizardStep === 3 && (
              <form id="media-wizard-form" onSubmit={handleWizardUpload} className="space-y-4">
                {uploadError && (
                  <div
                    role="alert"
                    className="border border-brand-red/40 bg-brand-red/5 px-3 py-2 text-xs text-brand-red-dark"
                  >
                    {uploadError}
                  </div>
                )}

                <label className="block border border-dashed border-warm-grey p-5 text-center cursor-pointer hover:border-charcoal bg-ivory-light/50">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                  />
                  <Upload className="w-5 h-5 text-bronze mx-auto mb-1.5" aria-hidden="true" />
                  <span className="font-sans text-xs text-charcoal font-medium block">
                    {uploadFile ? uploadFile.name : 'Tap or click to choose a photograph (JPG, PNG, WebP)'}
                  </span>
                </label>

                {uploadPreviewUrl && (
                  <div className="border border-warm-grey/40 bg-ivory-light p-2 flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={uploadPreviewUrl}
                      alt="Selected preview"
                      className="max-h-40 w-auto object-contain"
                    />
                  </div>
                )}

                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                    Friendly Name / Caption
                  </span>
                  <input
                    type="text"
                    value={friendlyCaption}
                    onChange={(e) => setFriendlyCaption(e.target.value)}
                    placeholder="e.g. Norwood Living Room Finished Walls"
                    className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm text-charcoal"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark block mb-1">
                    Descriptive Alt Text *
                  </span>
                  <input
                    type="text"
                    required
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                    placeholder="Describe what is visible in the photograph"
                    className="w-full bg-ivory-light border border-warm-grey px-3 py-2 text-sm text-charcoal"
                  />
                </label>
              </form>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-warm-grey/40">
              {wizardStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep((s) => (s === 3 ? 2 : 1))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-warm-grey text-xs font-mono uppercase text-charcoal cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>
              ) : (
                <span />
              )}

              {wizardStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep((s) => (s === 1 ? 2 : 3))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-charcoal text-ivory text-xs font-mono uppercase cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  form="media-wizard-form"
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-charcoal text-ivory hover:bg-brand-red text-xs font-mono uppercase cursor-pointer disabled:opacity-50"
                >
                  <span>{isUploading ? 'Uploading...' : 'Save Photograph'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

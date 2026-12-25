'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  FeaturedCompanyAuditEntry,
  FeaturedCompanyRecord,
  PublicFeaturedCompany,
} from '@/lib/cms/featuredCompaniesTypes';
import { CompanyMarqueeBand } from '@/components/home/CompanyMarqueeBand';

export function AdminCompaniesWorkspace({
  initialCompanies,
  canPublish,
  storageMode,
}: {
  initialCompanies: FeaturedCompanyRecord[];
  canPublish: boolean;
  storageMode: 'supabase' | 'local';
}) {
  const router = useRouter();
  const [companies, setCompanies] = useState<FeaturedCompanyRecord[]>(initialCompanies);
  const [selectedId, setSelectedId] = useState<string | null>(initialCompanies[0]?.id ?? null);
  const [isCreating, setIsCreating] = useState(false);

  const [nameInput, setNameInput] = useState(initialCompanies[0]?.name ?? '');
  const [websiteInput, setWebsiteInput] = useState(initialCompanies[0]?.website_url ?? '');
  const [visibleInput, setVisibleInput] = useState<boolean>(initialCompanies[0]?.is_visible ?? false);
  const [approvalConfirmed, setApprovalConfirmed] = useState<boolean>(
    initialCompanies[0]?.approval_confirmed ?? false
  );
  const [queuedLogoFile, setQueuedLogoFile] = useState<File | null>(null);
  const [queuedLogoPreviewUrl, setQueuedLogoPreviewUrl] = useState<string | null>(null);

  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');
  const [includeDraftInPreview, setIncludeDraftInPreview] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [auditEntries, setAuditEntries] = useState<FeaturedCompanyAuditEntry[]>([]);

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedCompany = useMemo(
    () => (isCreating ? null : companies.find((c) => c.id === selectedId) ?? null),
    [companies, isCreating, selectedId]
  );

  const loadAudit = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/companies/${encodeURIComponent(id)}`, {
        cache: 'no-store',
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && Array.isArray(json.audit)) {
        setAuditEntries(json.audit);
      } else {
        setAuditEntries([]);
      }
    } catch {
      setAuditEntries([]);
    }
  };

  const selectCompany = (company: FeaturedCompanyRecord) => {
    if (queuedLogoPreviewUrl) URL.revokeObjectURL(queuedLogoPreviewUrl);
    setQueuedLogoFile(null);
    setQueuedLogoPreviewUrl(null);
    setIsCreating(false);
    setSelectedId(company.id);
    setNameInput(company.name);
    setWebsiteInput(company.website_url ?? '');
    setVisibleInput(company.is_visible);
    setApprovalConfirmed(company.approval_confirmed);
    setConfirmDeleteId(null);
    setErrorMsg(null);
    setStatusMsg(null);
    void loadAudit(company.id);
  };

  const startCreate = () => {
    if (queuedLogoPreviewUrl) URL.revokeObjectURL(queuedLogoPreviewUrl);
    setQueuedLogoFile(null);
    setQueuedLogoPreviewUrl(null);
    setIsCreating(true);
    setSelectedId(null);
    setNameInput('');
    setWebsiteInput('');
    setVisibleInput(false);
    setApprovalConfirmed(false);
    setAuditEntries([]);
    setConfirmDeleteId(null);
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const validateForm = (): string | null => {
    if (nameInput.trim().length < 2) {
      return 'Company name must be at least 2 characters.';
    }
    const url = websiteInput.trim();
    if (url) {
      try {
        const u = new URL(url);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          return 'Website URL must start with https:// or http://.';
        }
      } catch {
        return 'Please enter a valid website URL (e.g. https://example.com.au).';
      }
    }
    if (visibleInput && !approvalConfirmed) {
      return 'Please confirm client authorization before making this company visible on the homepage carousel.';
    }
    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErrorMsg(null);
    setStatusMsg(null);

    const valErr = validateForm();
    if (valErr) {
      setErrorMsg(valErr);
      return;
    }

    setBusy(true);
    try {
      if (isCreating) {
        const res = await fetch('/api/admin/companies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameInput.trim(),
            website_url: websiteInput.trim() || null,
            is_visible: canPublish ? visibleInput : false,
            approval_confirmed: approvalConfirmed,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to add company.');
        }

        let created: FeaturedCompanyRecord = json.company;
        if (queuedLogoFile) {
          const fd = new FormData();
          fd.append('file', queuedLogoFile);
          const upRes = await fetch(`/api/admin/companies/${encodeURIComponent(created.id)}/logo`, {
            method: 'POST',
            body: fd,
          });
          const upJson = await upRes.json().catch(() => null);
          if (!upRes.ok || !upJson?.success) {
            throw new Error(
              upJson?.error?.message ||
                upJson?.error ||
                'Company added, but transparent logo upload failed.'
            );
          }
          created = upJson.company;
        }

        const nextList = [...companies, created].sort((a, b) => a.sort_order - b.sort_order);
        setCompanies(nextList);
        selectCompany(created);
        setStatusMsg(`Added "${created.name}"${created.is_visible ? ' (Visible on Homepage)' : ' (Saved as Hidden Draft)'}.`);
        router.refresh();
      } else if (selectedCompany) {
        const res = await fetch(`/api/admin/companies/${encodeURIComponent(selectedCompany.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameInput.trim(),
            website_url: websiteInput.trim() || null,
            ...(canPublish ? { is_visible: visibleInput } : {}),
            approval_confirmed: approvalConfirmed,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.error?.message || json?.error || 'Unable to save company changes.');
        }
        const updated: FeaturedCompanyRecord = json.company;
        setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setStatusMsg(`Saved changes to "${updated.name}".`);
        void loadAudit(updated.id);
        router.refresh();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save company.');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadLogo = async (file: File) => {
    if (busy) return;
    setErrorMsg(null);
    setStatusMsg(null);

    if (file.type !== 'image/png' && file.type !== 'image/webp') {
      setErrorMsg('Please upload a transparent PNG or WebP logo image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Logo image must be 5MB or smaller.');
      return;
    }

    if (isCreating || !selectedCompany) {
      if (queuedLogoPreviewUrl) URL.revokeObjectURL(queuedLogoPreviewUrl);
      setQueuedLogoFile(file);
      setQueuedLogoPreviewUrl(URL.createObjectURL(file));
      setStatusMsg(`Logo "${file.name}" staged for preview and upload on save.`);
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(
        `/api/admin/companies/${encodeURIComponent(selectedCompany.id)}/logo`,
        {
          method: 'POST',
          body: fd,
        }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Logo upload failed.');
      }
      const updated: FeaturedCompanyRecord = json.company;
      setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setStatusMsg(`Uploaded transparent logo for "${updated.name}".`);
      void loadAudit(updated.id);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload logo.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (busy || !selectedCompany) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/companies/${encodeURIComponent(selectedCompany.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remove_logo: true }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to remove logo.');
      }
      const updated: FeaturedCompanyRecord = json.company;
      setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setStatusMsg(`Removed logo for "${updated.name}" (reverted to clean display typography).`);
      void loadAudit(updated.id);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to remove logo.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleVisibility = async (company: FeaturedCompanyRecord) => {
    if (busy || !canPublish) return;
    const nextVisible = !company.is_visible;
    if (nextVisible && !company.approval_confirmed) {
      selectCompany(company);
      setVisibleInput(true);
      setErrorMsg(
        `Please review "${company.name}" and check the client authorization confirmation box before publishing to the homepage.`
      );
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/companies/${encodeURIComponent(company.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_visible: nextVisible }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to update visibility.');
      }
      const updated: FeaturedCompanyRecord = json.company;
      setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      if (selectedId === updated.id) {
        setVisibleInput(updated.is_visible);
      }
      setStatusMsg(
        `"${updated.name}" is now ${updated.is_visible ? 'visible on the homepage carousel' : 'hidden from the homepage'}.`
      );
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to toggle visibility.');
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (busy || !canPublish) return;
    const target = index + direction;
    if (target < 0 || target >= companies.length) return;

    const reordered = [...companies];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const orderedIds = reordered.map((c) => c.id);

    setCompanies(reordered.map((c, idx) => ({ ...c, sort_order: idx })));
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/companies/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Reorder failed.');
      }
      setCompanies(json.companies);
      setStatusMsg(`Updated carousel order for "${moved.name}".`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reorder companies.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (busy || !canPublish) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const target = companies.find((c) => c.id === id);
      const res = await fetch(`/api/admin/companies/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error?.message || json?.error || 'Unable to remove company.');
      }
      const remaining = companies.filter((c) => c.id !== id);
      setCompanies(remaining);
      setConfirmDeleteId(null);
      if (selectedId === id) {
        if (remaining[0]) selectCompany(remaining[0]);
        else startCreate();
      }
      setStatusMsg(`Removed "${target?.name ?? 'company'}" from the carousel.`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to remove company.');
    } finally {
      setBusy(false);
    }
  };

  const previewItems: PublicFeaturedCompany[] = useMemo(() => {
    const base = companies
      .filter((c) => c.is_visible && c.approval_confirmed)
      .map((c) => {
        if (includeDraftInPreview && selectedCompany && c.id === selectedCompany.id) {
          return {
            id: c.id,
            name: nameInput.trim() || c.name,
            href: websiteInput.trim() || null,
            logoUrl: c.logo_url,
          };
        }
        return {
          id: c.id,
          name: c.name,
          href: c.website_url,
          logoUrl: c.logo_url,
        };
      });

    if (includeDraftInPreview && isCreating && nameInput.trim().length >= 2) {
      base.push({
        id: 'preview-new',
        name: nameInput.trim(),
        href: websiteInput.trim() || null,
        logoUrl: queuedLogoPreviewUrl,
      });
    } else if (
      includeDraftInPreview &&
      selectedCompany &&
      !selectedCompany.is_visible &&
      nameInput.trim().length >= 2
    ) {
      base.push({
        id: selectedCompany.id,
        name: nameInput.trim(),
        href: websiteInput.trim() || null,
        logoUrl: selectedCompany.logo_url,
      });
    }

    return base;
  }, [
    companies,
    includeDraftInPreview,
    isCreating,
    nameInput,
    queuedLogoPreviewUrl,
    selectedCompany,
    websiteInput,
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-warm-grey/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bronze">
              HOMEPAGE CAROUSEL MANAGEMENT
            </span>
            <span className="px-2 py-0.5 bg-ivory-light border border-warm-grey/60 font-mono text-[10px] uppercase tracking-wider text-charcoal">
              {storageMode === 'supabase' ? 'Supabase CMS DB' : 'Isolated Local CMS Store'}
            </span>
          </div>
          <h1 className="type-section-title text-3xl text-charcoal">
            Manage Featured Companies
          </h1>
          <p className="font-sans text-sm text-charcoal/75 max-w-2xl">
            Add, edit, reorder, hide or publish companies shown in the &ldquo;Trusted Companies
            We&rsquo;ve Worked With&rdquo; carousel on the public homepage. Only display companies
            confirmed by STROVYN without implying unapproved endorsements.
          </p>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-wider cursor-pointer self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Company</span>
        </button>
      </section>

      {!canPublish && (
        <div className="bg-amber-50 border border-amber-700/30 p-4 text-xs font-sans text-amber-950">
          Your role is <strong>Editor</strong>: you can add new hidden drafts and upload draft logos,
          while <strong>Publishers</strong> and <strong>Administrators</strong> control visibility,
          ordering, and removal on the public homepage.
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="bg-red-50 border border-red-400 p-4 text-xs font-sans text-red-900">
          {errorMsg}
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-700/40 p-4 text-xs font-sans text-emerald-900 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Workspace Grid: Ordered Company Roster + Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Roster List */}
        <section className="xl:col-span-6 bg-white border border-warm-grey/60 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-warm-grey/40 pb-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-bronze">
              Carousel Order ({companies.length})
            </h2>
            <span className="font-mono text-[10px] text-warm-grey-dark">
              {companies.filter((c) => c.is_visible).length} visible
            </span>
          </div>

          {companies.length === 0 ? (
            <p className="font-sans text-sm text-charcoal/70 py-6 text-center">
              No companies configured yet. Click &ldquo;Add Company&rdquo; to begin.
            </p>
          ) : (
            <div className="divide-y divide-warm-grey/30">
              {companies.map((company, idx) => {
                const isSelected = !isCreating && selectedId === company.id;
                return (
                  <div
                    key={company.id}
                    className={`py-3.5 px-2.5 transition-colors ${
                      isSelected ? 'bg-ivory-light border-l-2 border-bronze' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-warm-grey-dark w-6 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {company.logo_url ? (
                          <div className="w-16 h-10 bg-ivory border border-warm-grey/40 flex items-center justify-center p-1 shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={company.logo_url}
                              alt={company.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <span className="px-2 py-1 border border-warm-grey/40 bg-ivory-light font-mono text-[9px] uppercase tracking-wider text-warm-grey-dark shrink-0">
                            Text
                          </span>
                        )}
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => selectCompany(company)}
                            className="font-sans text-sm font-semibold text-charcoal hover:text-bronze text-left truncate block max-w-full cursor-pointer"
                          >
                            {company.name}
                          </button>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5">
                            <span
                              className={`font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 border ${
                                company.is_visible
                                  ? 'border-emerald-800/40 bg-emerald-50 text-emerald-900'
                                  : 'border-warm-grey bg-ivory text-warm-grey-dark'
                              }`}
                            >
                              {company.is_visible ? 'Visible' : 'Hidden'}
                            </span>
                            {company.website_url && (
                              <a
                                href={company.website_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[10px] text-warm-grey-dark hover:text-charcoal"
                              >
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                <span className="truncate max-w-[140px]">
                                  {company.website_url.replace(/^https?:\/\/(www\.)?/, '')}
                                </span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {canPublish && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMove(idx, -1)}
                              disabled={busy || idx === 0}
                              aria-label={`Move ${company.name} up`}
                              className="p-1.5 border border-warm-grey/60 text-charcoal hover:border-charcoal disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(idx, 1)}
                              disabled={busy || idx === companies.length - 1}
                              aria-label={`Move ${company.name} down`}
                              className="p-1.5 border border-warm-grey/60 text-charcoal hover:border-charcoal disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleVisibility(company)}
                              disabled={busy}
                              aria-label={
                                company.is_visible
                                  ? `Hide ${company.name}`
                                  : `Show ${company.name}`
                              }
                              title={company.is_visible ? 'Hide from homepage' : 'Show on homepage'}
                              className="p-1.5 border border-warm-grey/60 text-charcoal hover:border-charcoal disabled:opacity-30 cursor-pointer"
                            >
                              {company.is_visible ? (
                                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => selectCompany(company)}
                          aria-label={`Edit ${company.name}`}
                          className="p-1.5 border border-warm-grey/60 text-charcoal hover:border-charcoal cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {canPublish &&
                          (confirmDeleteId === company.id ? (
                            <div className="flex items-center gap-1 ml-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(company.id)}
                                disabled={busy}
                                className="px-2 py-1 bg-red-700 text-white font-mono text-[9px] uppercase tracking-wider cursor-pointer"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="p-1 border border-warm-grey text-charcoal cursor-pointer"
                                aria-label="Cancel removal"
                              >
                                <X className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(company.id)}
                              disabled={busy}
                              aria-label={`Remove ${company.name}`}
                              className="p-1.5 border border-warm-grey/60 text-red-700 hover:border-red-700 disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Add / Edit Form & Transparent Logo Upload */}
        <section className="xl:col-span-6 bg-white border border-warm-grey/60 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-warm-grey/40 pb-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-bronze">
              {isCreating
                ? 'New Featured Company'
                : `Edit: ${selectedCompany?.name ?? 'Select Company'}`}
            </h2>
            {selectedCompany && (
              <span className="font-mono text-[10px] text-warm-grey-dark">
                ID: {selectedCompany.id.slice(0, 8)}
              </span>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label
                htmlFor="company-name-input"
                className="block font-mono text-[10px] uppercase tracking-wider text-charcoal/80 mb-1.5"
              >
                Company Name *
              </label>
              <input
                id="company-name-input"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Adelaide Building Partners"
                className="w-full bg-ivory-light border border-warm-grey px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
              />
            </div>

            <div>
              <label
                htmlFor="company-website-input"
                className="block font-mono text-[10px] uppercase tracking-wider text-charcoal/80 mb-1.5"
              >
                Official Website Link (Optional)
              </label>
              <input
                id="company-website-input"
                type="url"
                value={websiteInput}
                onChange={(e) => setWebsiteInput(e.target.value)}
                placeholder="https://example.com.au"
                className="w-full bg-ivory-light border border-warm-grey px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
              />
            </div>

            {/* Transparent Logo Upload */}
            <div className="p-4 bg-ivory-light border border-warm-grey/50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="company-logo-upload"
                  className="font-mono text-[10px] uppercase tracking-wider text-charcoal font-medium"
                >
                  Transparent Company Logo (PNG / WebP, Optional)
                </label>
                {!isCreating && selectedCompany?.logo_url && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    disabled={busy}
                    className="font-mono text-[10px] uppercase tracking-wider text-red-700 hover:underline cursor-pointer"
                  >
                    Remove Logo Image
                  </button>
                )}
              </div>
              <p className="font-sans text-xs text-warm-grey-dark">
                Upload a transparent PNG or WebP logo (max 5MB). When no logo image is uploaded, the
                carousel displays the company name in clean display typography.
              </p>

              {(queuedLogoPreviewUrl || (!isCreating && selectedCompany?.logo_url)) && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-[#ECE8E1] border border-black/10 flex flex-col items-center gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={queuedLogoPreviewUrl || selectedCompany?.logo_url || ''}
                      alt={nameInput || 'Light theme preview'}
                      className="h-10 w-auto max-w-full object-contain"
                    />
                    <span className="font-mono text-[9px] uppercase text-[#67645F]">
                      Light Strip Check
                    </span>
                  </div>
                  <div className="p-3 bg-[#0D0D0D] border border-white/15 flex flex-col items-center gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={queuedLogoPreviewUrl || selectedCompany?.logo_url || ''}
                      alt={nameInput || 'Dark theme preview'}
                      className="h-10 w-auto max-w-full object-contain"
                    />
                    <span className="font-mono text-[9px] uppercase text-zinc-400">
                      Dark Strip Check
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-charcoal bg-white text-xs font-mono uppercase tracking-wider text-charcoal hover:bg-charcoal hover:text-ivory transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{selectedCompany?.logo_url ? 'Replace Logo PNG/WebP' : 'Upload Logo PNG/WebP'}</span>
                  <input
                    id="company-logo-upload"
                    type="file"
                    accept="image/png,image/webp,.png,.webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadLogo(f);
                      e.currentTarget.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Authorization & Visibility Controls */}
            <div className="space-y-3 border-t border-warm-grey/40 pt-4">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs font-sans text-charcoal/85">
                <input
                  type="checkbox"
                  checked={approvalConfirmed}
                  onChange={(e) => setApprovalConfirmed(e.target.checked)}
                  className="mt-0.5 accent-bronze"
                />
                <span>
                  I confirm STROVYN has factual project/supplier authorization to display this company
                  without implying unapproved endorsement.
                </span>
              </label>

              {canPublish && (
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-mono uppercase tracking-wider text-charcoal">
                  <input
                    type="checkbox"
                    checked={visibleInput}
                    onChange={(e) => setVisibleInput(e.target.checked)}
                    className="accent-bronze"
                  />
                  <span>Visible in Public Homepage Carousel</span>
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? 'Saving...' : isCreating ? 'Create Company' : 'Save Changes'}</span>
              </button>
              {isCreating && companies.length > 0 && (
                <button
                  type="button"
                  onClick={() => selectCompany(companies[0])}
                  className="px-4 py-2.5 border border-warm-grey text-xs font-mono uppercase tracking-wider text-charcoal hover:border-charcoal cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {auditEntries.length > 0 && (
            <div className="pt-4 border-t border-warm-grey/40 space-y-2">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-warm-grey-dark">
                Recent Audit Trail
              </h3>
              <ul className="space-y-1 text-xs font-mono text-warm-grey-dark max-h-32 overflow-y-auto">
                {auditEntries.slice(0, 6).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2">
                    <span>
                      {a.action} &middot; {a.actor_name}
                    </span>
                    <span>{new Date(a.created_at).toLocaleDateString('en-AU')}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Live Carousel Preview Before Publishing */}
      <section className="bg-white border border-warm-grey/60 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-grey/40 pb-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bronze block">
              Live Pre-Publish Carousel Preview
            </span>
            <p className="font-sans text-xs text-warm-grey-dark mt-0.5">
              Inspect exact homepage appearance, spacing, and contrast before toggling visibility live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={includeDraftInPreview}
                onChange={(e) => setIncludeDraftInPreview(e.target.checked)}
                className="accent-bronze"
              />
              <span>Include Current Draft/Edits</span>
            </label>
            <div className="inline-flex border border-warm-grey">
              <button
                type="button"
                onClick={() => setPreviewTheme('light')}
                className={`px-3 py-1 font-mono text-[10px] uppercase tracking-wider cursor-pointer ${
                  previewTheme === 'light' ? 'bg-charcoal text-ivory' : 'bg-white text-charcoal'
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setPreviewTheme('dark')}
                className={`px-3 py-1 font-mono text-[10px] uppercase tracking-wider cursor-pointer ${
                  previewTheme === 'dark' ? 'bg-charcoal text-ivory' : 'bg-white text-charcoal'
                }`}
              >
                Dark
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-hidden border border-warm-grey/50">
          {previewItems.length === 0 ? (
            <div className="p-8 text-center font-mono text-xs text-warm-grey-dark bg-ivory-light">
              No visible companies to preview. Enable visibility on a company or check &ldquo;Include Current Draft/Edits&rdquo;.
            </div>
          ) : (
            <CompanyMarqueeBand items={previewItems} previewTheme={previewTheme} isPreview />
          )}
        </div>
      </section>
    </div>
  );
}

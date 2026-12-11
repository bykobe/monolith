'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HelpCircle, MoreHorizontal, X } from 'lucide-react';
import type { BrandFilter, BrandProfile } from '../types/brand';
import { FONT_PAIRINGS, SYMBL_HEAD_MARK_SVG } from '../data/defaultBrand';
import { filterBrandbooks } from '../utils/brandStorage';
import { BrandCoverPoster } from './BrandCoverPoster';
import { SvgSymbol } from './SvgSymbol';

interface DashboardViewProps {
  brandbooks: BrandProfile[];
  filter: BrandFilter;
  studioOwner: string;
  onChangeOwner: (name: string) => void;
  onChangeFilter: (filter: BrandFilter) => void;
  onOpenNewModal: () => void;
  onOpenBrandbook: (slug: string) => void;
  onTogglePublish: (id: string) => void;
  onDuplicateBrandbook: (id: string) => void;
  onDeleteBrandbook: (id: string) => void;
  onOpenExportModal: (brand: BrandProfile) => void;
  onOpenSettingsModal: (brand: BrandProfile) => void;
}

export function DashboardView({
  brandbooks,
  filter,
  studioOwner,
  onChangeOwner,
  onChangeFilter,
  onOpenNewModal,
  onOpenBrandbook,
  onTogglePublish,
  onDuplicateBrandbook,
  onDeleteBrandbook,
  onOpenExportModal,
  onOpenSettingsModal,
}: DashboardViewProps) {
  const [showAiCard, setShowAiCard] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showOwnerPopover, setShowOwnerPopover] = useState(false);
  const [ownerDraft, setOwnerDraft] = useState(studioOwner);
  const [showTourModal, setShowTourModal] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleBooks = filterBrandbooks(brandbooks, filter);
  const draftCount = brandbooks.filter((b) => b.status === 'draft').length;
  const publishedCount = brandbooks.filter((b) => b.status === 'published').length;
  const primaryForAi = brandbooks[0];

  const getPairingFont = (pairingId: string) =>
    FONT_PAIRINGS.find((p) => p.id === pairingId)?.displayFont || 'DM Sans';

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-gsap-header]', {
        y: 10,
        opacity: 0,
        duration: 0.28,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('[data-gsap-card]', {
        y: 14,
        opacity: 0,
        duration: 0.3,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, containerRef);

    return () => ctx.revert();
  }, [filter]);

  return (
    <div ref={containerRef} className="symbl-dashboard">
      {/* Left White Sidebar */}
      <aside className="symbl-sidebar w-full md:w-[236px] shrink-0 px-6 py-6 flex flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={() => onChangeFilter('all')}
            className="text-[#0A0A0A] hover:opacity-75 transition-opacity focus-visible:outline-2 focus-visible:outline-[#1423F0]"
            aria-label="Symbl Home"
          >
            <SvgSymbol svg={SYMBL_HEAD_MARK_SVG} className="w-7 h-7" />
          </button>

          <nav className="mt-8 md:mt-11 flex md:flex-col gap-5 md:gap-2.5" aria-label="Brandbooks filter">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'published', label: 'Published' },
                { id: 'drafts', label: 'Drafts' },
              ] as const
            ).map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeFilter(item.id)}
                  className={`text-left text-[15px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#111111] font-medium'
                      : 'text-[#8C8C8C] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex flex-col gap-3.5 mt-10">
          {showAiCard && primaryForAi && (
            <div className="symbl-ai-card p-4 relative">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SvgSymbol svg={SYMBL_HEAD_MARK_SVG} className="w-5 h-5 text-white" />
                  <span className="text-[10px] tracking-[0.06em] uppercase text-[#A3A3A3]">
                    SYMBL SKILL
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAiCard(false)}
                  className="text-[#8E8E8E] hover:text-white transition-colors p-0.5 cursor-pointer"
                  aria-label="Dismiss AI prompt card"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="font-editorial text-[19px] leading-[1.2] font-normal mt-4 mb-5 text-white">
                Your brandbooks, one prompt away.
              </p>

              <button
                type="button"
                onClick={() => onOpenExportModal(primaryForAi)}
                className="symbl-ai-cta w-full bg-white text-[#111111] py-2 text-[13px] font-medium cursor-pointer whitespace-nowrap"
              >
                Connect your AI
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowTourModal(true)}
            className="flex items-center justify-between text-[13px] text-[#333333] hover:text-[#000000] py-1 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <HelpCircle className="w-4 h-4 text-[#666666]" />
              Help &amp; tour
            </span>
            <span className="text-[12px] text-[#8C8C8C] tabular-nums">4/4</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewModal}
            className="w-full bg-[#0A0A0A] text-white py-2.5 text-[13px] font-medium hover:bg-[#222222] transition-colors cursor-pointer whitespace-nowrap"
          >
            New Brandbook
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 px-6 sm:px-10 lg:px-14 py-7 flex flex-col">
        {/* Top Greeting Bar */}
        <div className="flex items-center justify-end gap-3.5 mb-8 relative">
          <button
            type="button"
            onClick={() => {
              setOwnerDraft(studioOwner);
              setShowOwnerPopover((v) => !v);
            }}
            className="inline-flex items-center gap-3 text-[13.5px] text-[#555555] hover:text-[#111111] transition-colors cursor-pointer"
          >
            <span>Hello, {studioOwner}</span>
            <span
              className="w-9 h-9 rounded-full shrink-0 border border-black/10"
              style={{
                background:
                  'radial-gradient(circle at 30% 30%, #243BFF 0%, #090D6E 62%, #040533 100%)',
              }}
              aria-hidden="true"
            />
          </button>

          {showOwnerPopover && (
            <div className="absolute top-12 right-0 bg-white border border-[#E2E2E2] p-3.5 w-60 shadow-lg z-30">
              <label htmlFor="studio-owner-input" className="block text-[11px] text-[#777777] mb-1.5">
                Studio Profile Name
              </label>
              <div className="flex gap-2">
                <input
                  id="studio-owner-input"
                  type="text"
                  value={ownerDraft}
                  onChange={(e) => setOwnerDraft(e.target.value)}
                  className="flex-1 min-w-0 border border-[#DDDDDD] px-2.5 py-1 text-[13px] text-[#111111] focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="button"
                  onClick={() => {
                    onChangeOwner(ownerDraft.trim() || 'Studio');
                    setShowOwnerPopover(false);
                  }}
                  className="bg-[#0A0A0A] text-white px-3 py-1 text-[12px] font-medium cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Title & Count */}
        <div className="max-w-[1060px] w-full">
          <div data-gsap-header>
            <h1 className="font-editorial text-[40px] sm:text-[46px] font-normal tracking-[-0.025em] leading-[1.05] text-[#111111]">
              Brandbooks
            </h1>
            <p className="text-[13px] text-[#7D7D7D] mt-2 tabular-nums">
              {draftCount}/10 drafts · {publishedCount} published
            </p>
          </div>

          {/* 2-Column Workspace Grid */}
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-[292px_1fr] gap-4 items-start">
            {/* Left New Brandbook Card */}
            <button
              type="button"
              data-gsap-card
              onClick={onOpenNewModal}
              className="symbl-new-card w-full p-6 flex flex-col justify-between min-h-[420px] text-left cursor-pointer group"
            >
              <div className="w-full flex items-center justify-center py-6">
                <BrandCoverPoster
                  name="NEW BRANDBOOK"
                  color="#1423F0"
                  symbolSvg={SYMBL_HEAD_MARK_SVG}
                  displayFont="DM Sans"
                  size="md"
                  className="w-[144px]"
                />
              </div>

              <div>
                <p className="text-[12px] text-[#8E8E8E]">Free</p>
                <p className="font-editorial text-[24px] font-normal text-white leading-tight mt-0.5">
                  New Brandbook
                </p>
                <p className="text-[12.5px] text-[#9A9A9A] mt-1.5">
                  Start a brand guideline from your logo.
                </p>
              </div>
            </button>

            {/* Right Brandbook Cards */}
            <div className="space-y-4">
              {visibleBooks.length === 0 ? (
                <div className="bg-white border border-[#EAEAEA] p-10 text-center">
                  <p className="font-editorial text-[22px] text-[#111111]">
                    No {filter} brandbooks
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNewModal}
                    className="mt-4 bg-[#0A0A0A] text-white px-5 py-2 text-[13px] font-medium cursor-pointer"
                  >
                    Create Brandbook
                  </button>
                </div>
              ) : (
                visibleBooks.map((book) => {
                  const isPublished = book.status === 'published';
                  return (
                    <article
                      key={book.id}
                      data-gsap-card
                      className="symbl-brand-card p-4 sm:p-5 flex items-stretch gap-5 relative"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenBrandbook(book.slug)}
                        className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1423F0]"
                        aria-label={`Open ${book.name}`}
                      >
                        <BrandCoverPoster
                          name={book.name}
                          color={book.accentColor}
                          symbolSvg={book.symbolSvg}
                          displayFont={getPairingFont(book.selectedPairingId)}
                          size="sm"
                          className="w-[104px] sm:w-[116px]"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenBrandbook(book.slug)}
                            className="text-left min-w-0 cursor-pointer group"
                          >
                            <h2 className="text-[16px] font-medium text-[#111111] truncate group-hover:underline">
                              {book.name}
                            </h2>
                            <p className="text-[12.5px] text-[#8E8E8E] mt-1 tabular-nums">
                              {isPublished ? 'Published' : 'Draft'} · Created {book.createdAt}
                            </p>
                          </button>

                          <div className="relative shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId((cur) => (cur === book.id ? null : book.id))
                              }
                              className="p-1.5 text-[#777777] hover:text-[#111111] transition-colors cursor-pointer"
                              aria-label={`More options for ${book.name}`}
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>

                            {openMenuId === book.id && (
                              <div className="absolute right-0 top-8 w-44 bg-white border border-[#E2E2E2] shadow-lg z-20 py-1 text-[13px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenBrandbook(book.slug);
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-[#F4F4F4] text-[#111111] cursor-pointer"
                                >
                                  Open Studio
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenSettingsModal(book);
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-[#F4F4F4] text-[#111111] cursor-pointer"
                                >
                                  Settings
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenExportModal(book);
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-[#F4F4F4] text-[#111111] cursor-pointer"
                                >
                                  Export Assets
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onDuplicateBrandbook(book.id);
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-[#F4F4F4] text-[#111111] cursor-pointer"
                                >
                                  Duplicate
                                </button>
                                {brandbooks.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onDeleteBrandbook(book.id);
                                    }}
                                    className="w-full text-left px-3.5 py-2 hover:bg-[#FEF2F2] text-[#DC2626] cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-4">
                          <button
                            type="button"
                            onClick={() => onTogglePublish(book.id)}
                            className={`px-4 py-1.5 text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                              isPublished
                                ? 'bg-[#111111] text-white border-[#111111] hover:bg-[#333333]'
                                : 'bg-white text-[#111111] border-[#E0E0E0] hover:border-[#111111]'
                            }`}
                          >
                            {isPublished ? 'Published' : 'Publish'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Help & Tour Modal */}
      {showTourModal && (
        <div
          className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Symbl Studio Tour"
        >
          <div className="bg-white max-w-md w-full p-7 border border-[#E5E5E5] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-editorial text-[26px] font-normal text-[#111111]">
                Studio Guide
              </h2>
              <button
                type="button"
                onClick={() => setShowTourModal(false)}
                className="text-[#777777] hover:text-[#111111] p-1 cursor-pointer"
                aria-label="Close guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-5 space-y-3 text-[13.5px] text-[#444444]">
              <li>1. Upload any SVG symbol in New Brandbook to generate a live cover and guideline system.</li>
              <li>2. Use the brand-tinted sidebar inside a brandbook to move across Symbol, Colors, Typography, and Applications pages.</li>
              <li>3. Toggle Editor / Viewer at the bottom right to edit specs or preview the published client view.</li>
              <li>4. Export full SVG/PNG ZIP packs, CSS/W3C JSON/Tailwind tokens, SKILL.md, and A4 PDF spreads anytime.</li>
            </ol>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTourModal(false)}
                className="bg-[#0A0A0A] text-white px-5 py-2 text-[13px] font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

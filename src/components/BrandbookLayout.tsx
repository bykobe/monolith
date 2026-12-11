'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  LayoutGrid,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import type { BrandPageId, BrandProfile, EditorMode } from '../types/brand';
import { BRANDBOOK_NAV_PAGES, PAGE_TITLES } from '../data/defaultBrand';
import { isLightColor } from '../utils/colorMath';
import { SvgSymbol } from './SvgSymbol';

interface BrandbookLayoutProps {
  brand: BrandProfile;
  activePage: BrandPageId;
  editorMode: EditorMode;
  onSelectPage: (page: BrandPageId) => void;
  onStepPage: (dir: 'prev' | 'next') => void;
  onChangeMode: (mode: EditorMode) => void;
  onBackToDashboard: () => void;
  onTogglePublish: () => void;
  onOpenExport: () => void;
  onOpenSettings: () => void;
  children: ReactNode;
}

export function BrandbookLayout({
  brand,
  activePage,
  editorMode,
  onSelectPage,
  onStepPage,
  onChangeMode,
  onBackToDashboard,
  onTogglePublish,
  onOpenExport,
  onOpenSettings,
  children,
}: BrandbookLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<'symbol' | 'logotype' | 'colors', boolean>>({
    symbol: activePage.startsWith('symbol-'),
    logotype: activePage.startsWith('logotype-'),
    colors: activePage.startsWith('colors-'),
  });
  const pageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenGroups((prev) => ({
      symbol: activePage.startsWith('symbol-') ? true : prev.symbol,
      logotype: activePage.startsWith('logotype-') ? true : prev.logotype,
      colors: activePage.startsWith('colors-') ? true : prev.colors,
    }));
  }, [activePage]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageContainerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-gsap-page]', {
        y: 12,
        opacity: 0,
        duration: 0.28,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageContainerRef);

    return () => ctx.revert();
  }, [activePage]);

  const lightGround = isLightColor(brand.accentColor);
  const primaryInk = lightGround ? '#0D0E11' : '#FFFFFF';
  const mutedInk = lightGround ? 'rgba(13, 14, 17, 0.65)' : 'rgba(255, 255, 255, 0.65)';
  const subtleBorder = lightGround ? 'rgba(13, 14, 17, 0.12)' : 'rgba(255, 255, 255, 0.14)';

  const symbolPages = BRANDBOOK_NAV_PAGES.filter((p) => p.group === 'symbol');
  const logotypePages = BRANDBOOK_NAV_PAGES.filter((p) => p.group === 'logotype');
  const colorPages = BRANDBOOK_NAV_PAGES.filter((p) => p.group === 'colors');
  const appPages = BRANDBOOK_NAV_PAGES.filter((p) => p.group === 'applications');

  const toggleGroup = (key: 'symbol' | 'logotype' | 'colors') => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNavClick = (page: BrandPageId) => {
    onSelectPage(page);
    setMobileMenuOpen(false);
    if (page.startsWith('logotype-')) {
      setOpenGroups((p) => ({ ...p, logotype: true }));
    } else if (page.startsWith('colors-')) {
      setOpenGroups((p) => ({ ...p, colors: true }));
    } else if (page.startsWith('symbol-')) {
      setOpenGroups((p) => ({ ...p, symbol: true }));
    }
  };

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full justify-between px-6 py-7 overflow-y-auto">
      <div>
        {/* Brand lockup top-left */}
        <button
          type="button"
          onClick={() => handleNavClick('symbol-logo')}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
          style={{ color: primaryInk }}
        >
          <SvgSymbol svg={brand.symbolSvg} className="w-6 h-6 shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-tight leading-[1.1] max-w-[140px] truncate">
            {brand.name}
          </span>
        </button>

        {/* Foundations Section */}
        <div className="mt-10">
          <p
            className="text-[13px] font-medium mb-3"
            style={{ color: primaryInk }}
          >
            Foundations
          </p>

          <div className="space-y-2.5">
            {/* Symbol Group */}
            <div>
              <button
                type="button"
                onClick={() => toggleGroup('symbol')}
                className="w-full flex items-center justify-between text-[13px] py-0.5 cursor-pointer"
                style={{ color: primaryInk }}
              >
                <span>Symbol</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openGroups.symbol ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openGroups.symbol && (
                <div className="mt-1.5 pl-3.5 space-y-1.5">
                  {symbolPages.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`block w-full text-left text-[12.5px] py-0.5 transition-opacity cursor-pointer ${
                          isActive ? 'font-medium' : 'hover:opacity-100'
                        }`}
                        style={{ color: isActive ? primaryInk : mutedInk }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Logotype Group */}
            <div>
              <button
                type="button"
                onClick={() => toggleGroup('logotype')}
                className="w-full flex items-center justify-between text-[13px] py-0.5 cursor-pointer"
                style={{ color: primaryInk }}
              >
                <span>Logotype</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openGroups.logotype ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openGroups.logotype && (
                <div className="mt-1.5 pl-3.5 space-y-1.5">
                  {logotypePages.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`block w-full text-left text-[12.5px] py-0.5 transition-opacity cursor-pointer ${
                          isActive ? 'font-medium' : 'hover:opacity-100'
                        }`}
                        style={{ color: isActive ? primaryInk : mutedInk }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Colors Group */}
            <div>
              <button
                type="button"
                onClick={() => toggleGroup('colors')}
                className="w-full flex items-center justify-between text-[13px] py-0.5 cursor-pointer"
                style={{ color: primaryInk }}
              >
                <span>Colors</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openGroups.colors ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openGroups.colors && (
                <div className="mt-1.5 pl-3.5 space-y-1.5">
                  {colorPages.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`block w-full text-left text-[12.5px] py-0.5 transition-opacity cursor-pointer ${
                          isActive ? 'font-medium' : 'hover:opacity-100'
                        }`}
                        style={{ color: isActive ? primaryInk : mutedInk }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Typography & Visuals */}
            <button
              type="button"
              onClick={() => handleNavClick('typography')}
              className={`block w-full text-left text-[13px] py-0.5 cursor-pointer ${
                activePage === 'typography' ? 'font-semibold' : ''
              }`}
              style={{
                color: activePage === 'typography' ? primaryInk : mutedInk,
              }}
            >
              Typography
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('visuals')}
              className={`block w-full text-left text-[13px] py-0.5 cursor-pointer ${
                activePage === 'visuals' ? 'font-semibold' : ''
              }`}
              style={{
                color: activePage === 'visuals' ? primaryInk : mutedInk,
              }}
            >
              Visuals
            </button>
          </div>
        </div>

        {/* Applications Section */}
        <div
          className="mt-8 pt-6"
          style={{ borderTop: `1px solid ${subtleBorder}` }}
        >
          <p
            className="text-[13px] font-medium mb-3"
            style={{ color: primaryInk }}
          >
            Applications
          </p>
          <div className="space-y-2">
            {appPages.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left text-[13px] py-0.5 cursor-pointer ${
                    isActive ? 'font-semibold' : 'hover:opacity-100'
                  }`}
                  style={{ color: isActive ? primaryInk : mutedInk }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subtle footer back link inside sidebar */}
      <div
        className="pt-5 mt-8"
        style={{ borderTop: `1px solid ${subtleBorder}` }}
      >
        <button
          type="button"
          onClick={onOpenExport}
          className="text-[12px] font-medium hover:underline cursor-pointer"
          style={{ color: primaryInk }}
        >
          Export &amp; Tokens
        </button>
      </div>
    </div>
  );

  return (
    <div className="symbl-brandbook-shell">
      {/* Mobile Compact Header */}
      <div
        className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-black/10"
        style={{ backgroundColor: brand.accentColor, color: primaryInk }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 cursor-pointer"
            aria-label="Open brandbook menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <SvgSymbol svg={brand.symbolSvg} className="w-5 h-5 shrink-0" />
          <span className="text-[13px] font-medium truncate">{brand.name}</span>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-full bg-white/85 text-[#111111] shrink-0">
          <button
            type="button"
            onClick={() => onChangeMode('editor')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
              editorMode === 'editor' ? 'bg-[#111111] text-white' : 'text-[#555555]'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('viewer')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
              editorMode === 'viewer' ? 'bg-[#111111] text-white' : 'text-[#555555]'
            }`}
          >
            Viewer
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <aside
            className="w-[260px] h-full relative shadow-2xl"
            style={{ backgroundColor: brand.accentColor }}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-4 p-1.5 cursor-pointer"
              style={{ color: primaryInk }}
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarNav()}
          </aside>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Desktop Brand-Colored Sidebar */}
      {!sidebarCollapsed ? (
        <aside
          className="symbl-nav-rail hidden md:block w-[248px] shrink-0 sticky top-0 h-screen relative"
          style={{ backgroundColor: brand.accentColor }}
        >
          {renderSidebarNav()}

          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            aria-label="Collapse sidebar"
            className="w-8 h-8 rounded-full bg-white text-[#111111] border border-black/10 shadow-md flex items-center justify-center absolute -right-4 top-8 z-20 hover:scale-105 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setSidebarCollapsed(false)}
          aria-label="Expand sidebar"
          className="hidden md:flex fixed left-4 top-8 z-20 w-8 h-8 rounded-full bg-white text-[#111111] border border-black/10 shadow-md items-center justify-center hover:scale-105 transition-transform cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Main Minimalist Editorial Content Area */}
      <main className="flex-1 min-w-0 pb-28">
        <div
          ref={pageContainerRef}
          className="max-w-[920px] mx-auto px-6 sm:px-12 lg:px-16 pt-10 sm:pt-14"
        >
          <div data-gsap-page key={activePage}>
            <h1 className="text-[38px] sm:text-[46px] font-normal tracking-[-0.03em] leading-[1.05] text-[#111111] mb-8 sm:mb-10">
              {PAGE_TITLES[activePage]}
            </h1>

            {children}
          </div>
        </div>
      </main>

      {/* Bottom Floating Symbl Dock */}
      <div
        className={`symbl-dock fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 max-w-[calc(100vw-24px)] ${
          !sidebarCollapsed ? 'md:left-[calc(50%+124px)]' : ''
        }`}
      >
        <button
          type="button"
          onClick={onBackToDashboard}
          className="bg-white/95 backdrop-blur-md border border-black/8 shadow-[0_6px_24px_rgba(0,0,0,0.08)] rounded-full px-3 sm:px-4 py-2 sm:py-2.5 text-[12px] sm:text-[13px] font-medium text-[#111111] inline-flex items-center gap-1.5 sm:gap-2 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-[#555555]" />
          <span>Brandbooks</span>
        </button>

        <div className="hidden sm:flex bg-white/95 backdrop-blur-md border border-black/8 shadow-[0_6px_24px_rgba(0,0,0,0.08)] rounded-full px-2 py-2 items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onStepPage('prev')}
            aria-label="Previous page"
            className="p-1.5 text-[#111111] hover:bg-[#F0F0F0] rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onStepPage('next')}
            aria-label="Next page"
            className="p-1.5 text-[#111111] hover:bg-[#F0F0F0] rounded-full transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white/95 backdrop-blur-md border border-black/8 shadow-[0_6px_24px_rgba(0,0,0,0.08)] rounded-full px-2 sm:px-2.5 py-1.5 sm:py-2 flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            aria-label="Export brand assets"
            className="p-1.5 text-[#111111] hover:bg-[#F0F0F0] rounded-full transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Brandbook settings"
            className="p-1.5 text-[#111111] hover:bg-[#F0F0F0] rounded-full transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onTogglePublish}
          className={`backdrop-blur-md border shadow-[0_6px_24px_rgba(0,0,0,0.08)] rounded-full px-3 sm:px-4 py-2 sm:py-2.5 text-[12px] sm:text-[13px] font-medium inline-flex items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            brand.status === 'published'
              ? 'bg-[#111111] text-white border-[#111111] hover:bg-[#2A2A2A]'
              : 'bg-white/95 text-[#111111] border-black/8 hover:bg-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{brand.status === 'published' ? 'Published' : 'Publish'}</span>
        </button>
      </div>

      {/* Bottom-Right Floating Editor | Viewer Switch */}
      <div
        className="fixed bottom-5 right-5 z-30 hidden sm:flex items-center p-1 rounded-full bg-white/85 backdrop-blur-md border border-black/8 shadow-[0_6px_24px_rgba(0,0,0,0.09)]"
        role="group"
        aria-label="View mode"
      >
        <button
          type="button"
          onClick={() => onChangeMode('editor')}
          className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            editorMode === 'editor'
              ? 'bg-[#EAEAEA] text-[#111111]'
              : 'text-[#777777] hover:text-[#111111]'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => onChangeMode('viewer')}
          className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            editorMode === 'viewer'
              ? 'bg-[#111111] text-white'
              : 'text-[#777777] hover:text-[#111111]'
          }`}
        >
          Viewer
        </button>
      </div>
    </div>
  );
}

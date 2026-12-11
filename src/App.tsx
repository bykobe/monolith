import { useEffect, useMemo, useState } from 'react';
import type {
  BrandFilter,
  BrandPageId,
  BrandProfile,
  EditorMode,
} from './types/brand';
import {
  BRANDBOOK_NAV_PAGES,
  FONT_PAIRINGS,
  INITIAL_BRANDBOOKS,
} from './data/defaultBrand';
import {
  createBrandbookFromInput,
  getAdjacentPage,
  type CreateBrandInput,
} from './utils/brandStorage';
import { DashboardView } from './components/DashboardView';
import { NewBrandbookModal } from './components/NewBrandbookModal';
import { BrandbookLayout } from './components/BrandbookLayout';
import { SymbolPages } from './components/pages/SymbolPages';
import { LogotypePages } from './components/pages/LogotypePages';
import { ColorPages } from './components/pages/ColorPages';
import { TypographyPage } from './components/pages/TypographyPage';
import { VisualsPage } from './components/pages/VisualsPage';
import { ApplicationsPages } from './components/pages/ApplicationsPages';
import { ExportHubModal } from './components/ExportHubModal';
import { BrandSettingsModal } from './components/BrandSettingsModal';
import { PrintPdfModal } from './components/PrintPdfModal';

const STORAGE_BOOKS_KEY = 'symbl_studio_books_v2';
const STORAGE_OWNER_KEY = 'symbl_studio_owner_v2';

interface RouteState {
  view: 'dashboard' | 'brandbook';
  slug?: string;
  page: BrandPageId;
}

function parseHashRoute(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'brandbook') {
    return { view: 'dashboard', page: 'symbol-logo' };
  }
  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'brandbook' && parts[1]) {
    const candidatePage = parts[2] as BrandPageId | undefined;
    const validPage = BRANDBOOK_NAV_PAGES.some((p) => p.id === candidatePage)
      ? (candidatePage as BrandPageId)
      : 'symbol-logo';
    return { view: 'brandbook', slug: parts[1], page: validPage };
  }
  return { view: 'dashboard', page: 'symbol-logo' };
}

function loadStoredBooks(): BrandProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOOKS_KEY);
    if (!raw) return INITIAL_BRANDBOOKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    /* ignore storage parse errors */
  }
  return INITIAL_BRANDBOOKS;
}

function loadStoredOwner(): string {
  try {
    return localStorage.getItem(STORAGE_OWNER_KEY) || 'Studio';
  } catch {
    return 'Studio';
  }
}

export default function App() {
  const [brandbooks, setBrandbooks] = useState<BrandProfile[]>(loadStoredBooks);
  const [studioOwner, setStudioOwner] = useState<string>(loadStoredOwner);
  const [filter, setFilter] = useState<BrandFilter>('all');
  const [editorMode, setEditorMode] = useState<EditorMode>('editor');
  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(window.location.hash)
  );

  const [showNewModal, setShowNewModal] = useState(false);
  const [exportBrand, setExportBrand] = useState<BrandProfile | null>(null);
  const [settingsBrand, setSettingsBrand] = useState<BrandProfile | null>(null);
  const [printBrand, setPrintBrand] = useState<BrandProfile | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(brandbooks));
    } catch {
      /* ignore quota errors */
    }
  }, [brandbooks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_OWNER_KEY, studioOwner);
    } catch {
      /* ignore */
    }
  }, [studioOwner]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateDashboard = () => {
    window.location.hash = '#/brandbook';
    setRoute({ view: 'dashboard', page: 'symbol-logo' });
  };

  const navigateBrandbook = (slug: string, page: BrandPageId = 'symbol-logo') => {
    window.location.hash = `#/brandbook/${slug}/${page}`;
    setRoute({ view: 'brandbook', slug, page });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const activeBrand = useMemo(() => {
    if (route.view !== 'brandbook' || !route.slug) return null;
    return brandbooks.find((b) => b.slug === route.slug) || brandbooks[0] || null;
  }, [brandbooks, route]);

  const getPairing = (brand: BrandProfile) =>
    FONT_PAIRINGS.find((p) => p.id === brand.selectedPairingId) || FONT_PAIRINGS[0];

  const handleUpdateBrand = (id: string, patch: Partial<BrandProfile>) => {
    setBrandbooks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const handleTogglePublish = (id: string) => {
    setBrandbooks((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: b.status === 'published' ? 'draft' : 'published' }
          : b
      )
    );
  };

  const handleCreateBrandbook = (input: CreateBrandInput) => {
    const created = createBrandbookFromInput(input, brandbooks);
    setBrandbooks((prev) => [created, ...prev]);
    setShowNewModal(false);
    navigateBrandbook(created.slug, 'symbol-logo');
  };

  const handleDuplicateBrandbook = (id: string) => {
    const source = brandbooks.find((b) => b.id === id);
    if (!source) return;
    const copy = createBrandbookFromInput(
      {
        name: `${source.name} Copy`,
        symbolSvg: source.symbolSvg,
        wordmarkSvg: source.wordmarkSvg,
        colors: [source.accentColor],
      },
      brandbooks
    );
    setBrandbooks((prev) => [{ ...source, ...copy, status: 'draft' }, ...prev]);
  };

  const handleDeleteBrandbook = (id: string) => {
    if (brandbooks.length <= 1) return;
    setBrandbooks((prev) => prev.filter((b) => b.id !== id));
    if (activeBrand?.id === id) {
      navigateDashboard();
    }
  };

  const renderBrandbookPage = (brand: BrandProfile) => {
    const pairing = getPairing(brand);
    const page = route.page;

    if (page.startsWith('symbol-')) {
      return (
        <SymbolPages
          page={page}
          brand={brand}
          pairing={pairing}
          editorMode={editorMode}
          onUpdateBrand={(patch) => handleUpdateBrand(brand.id, patch)}
        />
      );
    }

    if (page.startsWith('logotype-')) {
      return (
        <LogotypePages
          page={page}
          brand={brand}
          pairing={pairing}
          editorMode={editorMode}
          onUpdateBrand={(patch) => handleUpdateBrand(brand.id, patch)}
        />
      );
    }

    if (page.startsWith('colors-')) {
      return (
        <ColorPages
          page={page}
          brand={brand}
          editorMode={editorMode}
          onUpdateBrand={(patch) => handleUpdateBrand(brand.id, patch)}
        />
      );
    }

    if (page === 'typography') {
      return (
        <TypographyPage
          brand={brand}
          pairing={pairing}
          editorMode={editorMode}
          onUpdateBrand={(patch) => handleUpdateBrand(brand.id, patch)}
        />
      );
    }

    if (page === 'visuals') {
      return <VisualsPage brand={brand} />;
    }

    return (
      <ApplicationsPages
        page={page}
        brand={brand}
        pairing={pairing}
        editorMode={editorMode}
      />
    );
  };

  return (
    <>
      {route.view === 'brandbook' && activeBrand ? (
        <BrandbookLayout
          brand={activeBrand}
          activePage={route.page}
          editorMode={editorMode}
          onSelectPage={(page) => navigateBrandbook(activeBrand.slug, page)}
          onStepPage={(dir) =>
            navigateBrandbook(activeBrand.slug, getAdjacentPage(route.page, dir))
          }
          onChangeMode={setEditorMode}
          onBackToDashboard={navigateDashboard}
          onTogglePublish={() => handleTogglePublish(activeBrand.id)}
          onOpenExport={() => setExportBrand(activeBrand)}
          onOpenSettings={() => setSettingsBrand(activeBrand)}
        >
          {renderBrandbookPage(activeBrand)}
        </BrandbookLayout>
      ) : (
        <DashboardView
          brandbooks={brandbooks}
          filter={filter}
          studioOwner={studioOwner}
          onChangeOwner={setStudioOwner}
          onChangeFilter={setFilter}
          onOpenNewModal={() => setShowNewModal(true)}
          onOpenBrandbook={(slug) => navigateBrandbook(slug, 'symbol-logo')}
          onTogglePublish={handleTogglePublish}
          onDuplicateBrandbook={handleDuplicateBrandbook}
          onDeleteBrandbook={handleDeleteBrandbook}
          onOpenExportModal={(brand) => setExportBrand(brand)}
          onOpenSettingsModal={(brand) => setSettingsBrand(brand)}
        />
      )}

      {showNewModal && (
        <NewBrandbookModal
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateBrandbook}
        />
      )}

      {exportBrand && (
        <ExportHubModal
          brand={exportBrand}
          pairing={getPairing(exportBrand)}
          onClose={() => setExportBrand(null)}
          onOpenPrintModal={() => setPrintBrand(exportBrand)}
        />
      )}

      {settingsBrand && (
        <BrandSettingsModal
          brand={settingsBrand}
          canDelete={brandbooks.length > 1}
          onClose={() => setSettingsBrand(null)}
          onSave={(patch) => handleUpdateBrand(settingsBrand.id, patch)}
          onDelete={() => handleDeleteBrandbook(settingsBrand.id)}
        />
      )}

      {printBrand && (
        <PrintPdfModal
          open
          brand={printBrand}
          pairing={getPairing(printBrand)}
          onClose={() => setPrintBrand(null)}
        />
      )}
    </>
  );
}

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import type {
  BrandFilter,
  BrandPageId,
  BrandProfile,
  EditorMode,
  FontPairing,
} from '../types/brand';
import { FONT_PAIRINGS, INITIAL_BRANDBOOKS } from '../data/defaultBrand';
import {
  createBrandbookFromInput,
  type CreateBrandInput,
} from '../utils/brandStorage';
import { NewBrandbookModal } from '../components/NewBrandbookModal';
import { ExportHubModal } from '../components/ExportHubModal';
import { BrandSettingsModal } from '../components/BrandSettingsModal';
import { PrintPdfModal } from '../components/PrintPdfModal';

const STORAGE_BOOKS_KEY = 'symbl_studio_books_v2';
const STORAGE_OWNER_KEY = 'symbl_studio_owner_v2';

function loadStoredBooks(): BrandProfile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKS_KEY);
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
    return window.localStorage.getItem(STORAGE_OWNER_KEY) || 'Studio';
  } catch {
    return 'Studio';
  }
}

interface BrandContextValue {
  brandbooks: BrandProfile[];
  studioOwner: string;
  filter: BrandFilter;
  editorMode: EditorMode;
  setStudioOwner: (name: string) => void;
  setFilter: (filter: BrandFilter) => void;
  setEditorMode: (mode: EditorMode) => void;
  getPairing: (brand: BrandProfile) => FontPairing;
  navigateDashboard: () => void;
  navigateBrandbook: (slug: string, page?: BrandPageId) => void;
  updateBrand: (id: string, patch: Partial<BrandProfile>) => void;
  togglePublish: (id: string) => void;
  duplicateBrandbook: (id: string) => void;
  deleteBrandbook: (id: string, currentSlug?: string) => void;
  openNewModal: () => void;
  openExportModal: (brand: BrandProfile) => void;
  openSettingsModal: (brand: BrandProfile) => void;
}

const BrandContext = createContext<BrandContextValue | null>(null);

export function BrandProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [brandbooks, setBrandbooks] = useState<BrandProfile[]>(INITIAL_BRANDBOOKS);
  const [studioOwner, setStudioOwner] = useState<string>('Studio');
  const [hydrated, setHydrated] = useState(false);

  const [filter, setFilter] = useState<BrandFilter>('all');
  const [editorMode, setEditorMode] = useState<EditorMode>('editor');

  const [showNewModal, setShowNewModal] = useState(false);
  const [exportBrandId, setExportBrandId] = useState<string | null>(null);
  const [settingsBrandId, setSettingsBrandId] = useState<string | null>(null);
  const [printBrandId, setPrintBrandId] = useState<string | null>(null);

  useEffect(() => {
    setBrandbooks(loadStoredBooks());
    setStudioOwner(loadStoredOwner());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(brandbooks));
    } catch {
      /* ignore quota errors */
    }
  }, [brandbooks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_OWNER_KEY, studioOwner);
    } catch {
      /* ignore */
    }
  }, [studioOwner, hydrated]);

  const getPairing = useCallback(
    (brand: BrandProfile) =>
      FONT_PAIRINGS.find((p) => p.id === brand.selectedPairingId) || FONT_PAIRINGS[0],
    []
  );

  const navigateDashboard = useCallback(() => {
    router.push('/');
  }, [router]);

  const navigateBrandbook = useCallback(
    (slug: string, page: BrandPageId = 'symbol-logo') => {
      router.push(`/brandbook/${encodeURIComponent(slug)}/${page}`);
    },
    [router]
  );

  const updateBrand = useCallback((id: string, patch: Partial<BrandProfile>) => {
    setBrandbooks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  }, []);

  const togglePublish = useCallback((id: string) => {
    setBrandbooks((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: b.status === 'published' ? 'draft' : 'published' }
          : b
      )
    );
  }, []);

  const handleCreateBrandbook = useCallback(
    (input: CreateBrandInput) => {
      let createdSlug = '';
      setBrandbooks((prev) => {
        const created = createBrandbookFromInput(input, prev);
        createdSlug = created.slug;
        return [created, ...prev];
      });
      setShowNewModal(false);
      if (createdSlug) {
        router.push(`/brandbook/${encodeURIComponent(createdSlug)}/symbol-logo`);
      }
    },
    [router]
  );

  const duplicateBrandbook = useCallback((id: string) => {
    setBrandbooks((prev) => {
      const source = prev.find((b) => b.id === id);
      if (!source) return prev;
      const copy = createBrandbookFromInput(
        {
          name: `${source.name} Copy`,
          symbolSvg: source.symbolSvg,
          wordmarkSvg: source.wordmarkSvg,
          colors: [source.accentColor],
        },
        prev
      );
      return [{ ...source, ...copy, status: 'draft' }, ...prev];
    });
  }, []);

  const deleteBrandbook = useCallback(
    (id: string, currentSlug?: string) => {
      let deletedSlug: string | undefined;
      setBrandbooks((prev) => {
        if (prev.length <= 1) return prev;
        deletedSlug = prev.find((b) => b.id === id)?.slug;
        return prev.filter((b) => b.id !== id);
      });
      if (currentSlug && deletedSlug === currentSlug) {
        router.push('/');
      }
    },
    [router]
  );

  const exportBrand = exportBrandId
    ? brandbooks.find((b) => b.id === exportBrandId) || null
    : null;
  const settingsBrand = settingsBrandId
    ? brandbooks.find((b) => b.id === settingsBrandId) || null
    : null;
  const printBrand = printBrandId
    ? brandbooks.find((b) => b.id === printBrandId) || null
    : null;

  return (
    <BrandContext.Provider
      value={{
        brandbooks,
        studioOwner,
        filter,
        editorMode,
        setStudioOwner,
        setFilter,
        setEditorMode,
        getPairing,
        navigateDashboard,
        navigateBrandbook,
        updateBrand,
        togglePublish,
        duplicateBrandbook,
        deleteBrandbook,
        openNewModal: () => setShowNewModal(true),
        openExportModal: (brand) => setExportBrandId(brand.id),
        openSettingsModal: (brand) => setSettingsBrandId(brand.id),
      }}
    >
      {children}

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
          onClose={() => setExportBrandId(null)}
          onOpenPrintModal={() => setPrintBrandId(exportBrand.id)}
        />
      )}

      {settingsBrand && (
        <BrandSettingsModal
          brand={settingsBrand}
          canDelete={brandbooks.length > 1}
          onClose={() => setSettingsBrandId(null)}
          onSave={(patch) => updateBrand(settingsBrand.id, patch)}
          onDelete={() => deleteBrandbook(settingsBrand.id, settingsBrand.slug)}
        />
      )}

      {printBrand && (
        <PrintPdfModal
          open
          brand={printBrand}
          pairing={getPairing(printBrand)}
          onClose={() => setPrintBrandId(null)}
        />
      )}
    </BrandContext.Provider>
  );
}

export function useBrandContext() {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    throw new Error('useBrandContext must be used inside BrandProvider');
  }
  return ctx;
}

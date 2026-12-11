'use client';

import { useMemo } from 'react';
import type { BrandPageId } from '../types/brand';
import { BRANDBOOK_NAV_PAGES } from '../data/defaultBrand';
import { getAdjacentPage } from '../utils/brandStorage';
import { useBrandContext } from '../context/BrandContext';
import { BrandbookLayout } from './BrandbookLayout';
import { SymbolPages } from './pages/SymbolPages';
import { LogotypePages } from './pages/LogotypePages';
import { ColorPages } from './pages/ColorPages';
import { TypographyPage } from './pages/TypographyPage';
import { VisualsPage } from './pages/VisualsPage';
import { ApplicationsPages } from './pages/ApplicationsPages';

interface BrandbookStudioViewProps {
  slug: string;
  section?: string;
}

export function BrandbookStudioView({ slug, section }: BrandbookStudioViewProps) {
  const {
    brandbooks,
    editorMode,
    setEditorMode,
    getPairing,
    navigateDashboard,
    navigateBrandbook,
    updateBrand,
    togglePublish,
    openExportModal,
    openSettingsModal,
  } = useBrandContext();

  const activeBrand = useMemo(() => {
    return brandbooks.find((b) => b.slug === slug) || brandbooks[0] || null;
  }, [brandbooks, slug]);

  const activePage: BrandPageId = useMemo(() => {
    const valid = BRANDBOOK_NAV_PAGES.some((p) => p.id === section);
    return valid ? (section as BrandPageId) : 'symbol-logo';
  }, [section]);

  if (!activeBrand) return null;

  const pairing = getPairing(activeBrand);

  const renderPage = () => {
    if (activePage.startsWith('symbol-')) {
      return (
        <SymbolPages
          page={activePage}
          brand={activeBrand}
          pairing={pairing}
          editorMode={editorMode}
          onUpdateBrand={(patch) => updateBrand(activeBrand.id, patch)}
        />
      );
    }

    if (activePage.startsWith('logotype-')) {
      return (
        <LogotypePages
          page={activePage}
          brand={activeBrand}
          pairing={pairing}
          editorMode={editorMode}
          onUpdateBrand={(patch) => updateBrand(activeBrand.id, patch)}
        />
      );
    }

    if (activePage.startsWith('colors-')) {
      return (
        <ColorPages
          page={activePage}
          brand={activeBrand}
          editorMode={editorMode}
          onUpdateBrand={(patch) => updateBrand(activeBrand.id, patch)}
        />
      );
    }

    if (activePage === 'typography') {
      return (
        <TypographyPage
          brand={activeBrand}
          pairing={pairing}
          editorMode={editorMode}
          onUpdateBrand={(patch) => updateBrand(activeBrand.id, patch)}
        />
      );
    }

    if (activePage === 'visuals') {
      return <VisualsPage brand={activeBrand} />;
    }

    return (
      <ApplicationsPages
        page={activePage}
        brand={activeBrand}
        pairing={pairing}
        editorMode={editorMode}
      />
    );
  };

  return (
    <BrandbookLayout
      brand={activeBrand}
      activePage={activePage}
      editorMode={editorMode}
      onSelectPage={(page) => navigateBrandbook(activeBrand.slug, page)}
      onStepPage={(dir) =>
        navigateBrandbook(activeBrand.slug, getAdjacentPage(activePage, dir))
      }
      onChangeMode={setEditorMode}
      onBackToDashboard={navigateDashboard}
      onTogglePublish={() => togglePublish(activeBrand.id)}
      onOpenExport={() => openExportModal(activeBrand)}
      onOpenSettings={() => openSettingsModal(activeBrand)}
    >
      {renderPage()}
    </BrandbookLayout>
  );
}

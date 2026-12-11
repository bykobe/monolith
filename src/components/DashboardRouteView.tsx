'use client';

import { DashboardView } from '../components/DashboardView';
import { useBrandContext } from '../context/BrandContext';

export function DashboardRouteView() {
  const {
    brandbooks,
    filter,
    studioOwner,
    setStudioOwner,
    setFilter,
    openNewModal,
    navigateBrandbook,
    togglePublish,
    duplicateBrandbook,
    deleteBrandbook,
    openExportModal,
    openSettingsModal,
  } = useBrandContext();

  return (
    <DashboardView
      brandbooks={brandbooks}
      filter={filter}
      studioOwner={studioOwner}
      onChangeOwner={setStudioOwner}
      onChangeFilter={setFilter}
      onOpenNewModal={openNewModal}
      onOpenBrandbook={(slug) => navigateBrandbook(slug, 'symbol-logo')}
      onTogglePublish={togglePublish}
      onDuplicateBrandbook={duplicateBrandbook}
      onDeleteBrandbook={(id) => deleteBrandbook(id)}
      onOpenExportModal={openExportModal}
      onOpenSettingsModal={openSettingsModal}
    />
  );
}

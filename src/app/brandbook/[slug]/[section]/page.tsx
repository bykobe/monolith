'use client';

import { useParams } from 'next/navigation';
import { BrandbookStudioView } from '../../../../components/BrandbookStudioView';

export default function BrandbookSectionPage() {
  const params = useParams<{ slug: string; section: string }>();
  const slug = decodeURIComponent(params?.slug || 'menadze-crunchies');
  const section = decodeURIComponent(params?.section || 'symbol-logo');
  return <BrandbookStudioView slug={slug} section={section} />;
}

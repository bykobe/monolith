'use client';

import { useParams } from 'next/navigation';
import { BrandbookStudioView } from '../../../components/BrandbookStudioView';

export default function BrandbookSlugDefaultPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params?.slug || 'menadze-crunchies');
  return <BrandbookStudioView slug={slug} section="symbol-logo" />;
}

import PublicSite from '@/components/public/PublicSite';
import { getPublicServices } from '@/lib/publicServices';

export const dynamic = 'force-dynamic';

// Always the customer booking site, even for a logged-in admin.
// Lets the admin keep the CRM in one tab and the customer view in another.
export default async function BookPage() {
  return <PublicSite services={await getPublicServices()} />;
}

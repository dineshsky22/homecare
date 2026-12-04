import CrmApp from '@/components/CrmApp';
import PublicSite from '@/components/public/PublicSite';
import { getAdminSession } from '@/lib/auth';
import { getPublicServices } from '@/lib/publicServices';

export const dynamic = 'force-dynamic';

// One URL for everyone: logged-in admins get the CRM, everyone else gets the booking site
export default async function HomePage() {
  const admin = await getAdminSession();
  if (admin) return <CrmApp />;
  return <PublicSite services={await getPublicServices()} />;
}

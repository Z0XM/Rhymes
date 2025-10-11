import { isAuthenticated } from '@/lib/auth';
import BrowseClient from './BrowseClient';

export default async function BrowsePage() {
  const isAdmin = await isAuthenticated();

  return <BrowseClient isAdmin={isAdmin} />;
    }

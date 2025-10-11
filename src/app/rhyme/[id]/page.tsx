import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getRhymeById } from '@/lib/data';
import { isAuthenticated } from '@/lib/auth';
import RhymeContent from './RhymeContent';

interface RhymePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function RhymePage({ params }: RhymePageProps) {
  const { id } = await params;
  const rhyme = await getRhymeById(id);

  if (!rhyme) {
    notFound();
  }

  const isAdmin = await isAuthenticated();

  return <RhymeContent rhyme={rhyme} isAdmin={isAdmin} />;
}

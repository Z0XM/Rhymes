import { NextResponse } from 'next/server';
import { getLanguages, getPhases, getTags } from '@/lib/data';
import { STATUS_OPTIONS } from '@/lib/constants';

export async function GET() {
  try {
    const [languages, phases, tags] = await Promise.all([
      getLanguages(),
      getPhases(),
      getTags(),
    ]);

    return NextResponse.json({
      statuses: STATUS_OPTIONS,
      languages: languages.map(l => l.name),
      phases: phases.map(p => p.name),
      tags: tags.map(t => t.name),
    });
  } catch (error) {
    console.error('Get metadata error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch metadata' },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { searchRhymes } from '@/lib/data';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    if (!query) {
      return NextResponse.json({ rhymes: [] });
    }

    const results = await searchRhymes(query);
    const limited = results.slice(0, limit);

    return NextResponse.json({ rhymes: limited, total: results.length });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    );
  }
}


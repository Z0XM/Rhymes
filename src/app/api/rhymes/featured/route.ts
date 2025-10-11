import { NextRequest, NextResponse } from 'next/server';
import { getFilteredRhymes } from '@/lib/data';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const filter = (searchParams.get('filter') || 'recent') as 'recent' | 'rated';
    const limit = parseInt(searchParams.get('limit') || '5', 10);

    const rhymes = await getFilteredRhymes(filter, limit);

    return NextResponse.json({ rhymes });
  } catch (error) {
    console.error('Get featured rhymes error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch featured rhymes' },
      { status: 500 }
    );
  }
}


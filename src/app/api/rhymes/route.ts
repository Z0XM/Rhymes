import { NextRequest, NextResponse } from 'next/server';
import { getPaginatedRhymes } from '@/lib/data';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const sortBy = searchParams.get('sortBy') || 'thoughtOn';
    const order = (searchParams.get('order') || 'desc') as 'asc' | 'desc';
    const search = searchParams.get('search') || undefined;
    const status = searchParams.get('status') || undefined;
    const language = searchParams.get('language') || undefined;
    const phase = searchParams.get('phase') || undefined;
    const tagsParam = searchParams.get('tags');
    const tags = tagsParam ? tagsParam.split(',') : undefined;

    const result = await getPaginatedRhymes({
      page,
      limit,
      sortBy,
      order,
      search,
      status,
      language,
      phase,
      tags,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Get rhymes error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rhymes' },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { createRhyme } from '@/lib/data';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    // Create the new rhyme
    const newRhyme = await createRhyme({
      title: body.title || '',
      content: body.content,
      status: body.status || 'Idea',
      language: body.language || 'English',
      rating: body.rating ? parseFloat(body.rating) : 0,
      phase: body.phase || 'New',
      tags: body.tags || [],
      thoughtOn: body.thought_on ? new Date(body.thought_on) : null,
    });

    return NextResponse.json({
      success: true,
      rhyme: newRhyme,
    });
  } catch (error) {
    console.error('Create rhyme error:', error);
    return NextResponse.json(
      { error: 'Failed to create rhyme' },
      { status: 500 }
    );
  }
}


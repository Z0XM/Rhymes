import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { updateRhyme } from '@/lib/data';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const numericId = parseInt(id, 10);
    
    if (isNaN(numericId)) {
      return NextResponse.json(
        { error: 'Invalid rhyme ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    
    // Prepare update data
    const updateData: any = {};
    
    if (body.title !== undefined) updateData.title = body.title;
    if (body.content !== undefined) updateData.content = body.content;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.language !== undefined) updateData.language = body.language;
    if (body.rating !== undefined) updateData.rating = parseFloat(body.rating);
    if (body.phase !== undefined) updateData.phase = body.phase;
    if (body.tags !== undefined) updateData.tags = body.tags;
    
    // Handle thought_on date
    if (body.thought_on !== undefined) {
      updateData.thoughtOn = body.thought_on ? new Date(body.thought_on) : null;
    }

    const updatedRhyme = await updateRhyme(numericId, updateData);

    return NextResponse.json(
      {
        success: true,
        rhyme: updatedRhyme,
      },
      {
        headers: {
          'Cache-Control': 'no-store', // Don't cache mutations
        },
      }
    );
  } catch (error) {
    console.error('Update rhyme error:', error);
    return NextResponse.json(
      { error: 'Failed to update rhyme' },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    // Forward to Python backend
    const backendResponse = await fetch(`${process.env.PYTHON_BACKEND_URL || 'http://localhost:8000'}/emotion-detect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!backendResponse.ok) {
      throw new Error('Backend emotion detection failed');
    }

    const result = await backendResponse.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error('Emotion Detection API Error:', error);
    return NextResponse.json(
      { error: 'Emotion detection processing failed' },
      { status: 500 }
    );
  }
}

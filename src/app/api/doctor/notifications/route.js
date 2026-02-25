import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Return empty array - will be populated with mock data on client
    return NextResponse.json([]);
  } catch (e) {
    console.error('Error reading notifications:', e);
    return NextResponse.json({ error: 'Could not read notifications' }, { status: 500 });
  }
}

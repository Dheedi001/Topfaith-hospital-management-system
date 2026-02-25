import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Return empty array - will be populated with mock data on client
    return NextResponse.json([]);
  } catch (e) {
    console.error('Error reading appointments:', e);
    return NextResponse.json({ error: 'Could not read appointments' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const data = await req.json();
    console.log('Appointment created:', data);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error creating appointment:', e);
    return NextResponse.json({ error: 'Could not create appointment' }, { status: 500 });
  }
}

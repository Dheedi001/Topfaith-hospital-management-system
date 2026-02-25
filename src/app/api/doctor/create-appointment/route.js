import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const data = await req.json();
    console.log('Creating appointment:', data);
    return NextResponse.json({ success: true, appointment: data });
  } catch (e) {
    console.error('Error creating appointment:', e);
    return NextResponse.json({ error: 'Could not create appointment' }, { status: 500 });
  }
}

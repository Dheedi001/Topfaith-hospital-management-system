import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const data = await req.json();
    console.log('Sending message:', data);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error sending message:', e);
    return NextResponse.json({ error: 'Could not send message' }, { status: 500 });
  }
}

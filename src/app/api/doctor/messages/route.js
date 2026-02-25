import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Return empty array - will be populated with mock data on client
    return NextResponse.json([]);
  } catch (e) {
    console.error('Error reading messages:', e);
    return NextResponse.json({ error: 'Could not read messages' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const data = await req.json();
    console.log('Message sent:', data);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error sending message:', e);
    return NextResponse.json({ error: 'Could not send message' }, { status: 500 });
  }
}

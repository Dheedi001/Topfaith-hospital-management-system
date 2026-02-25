import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const data = await req.json();
    console.log('Registering student:', data);
    return NextResponse.json({ success: true, student: data });
  } catch (e) {
    console.error('Error registering student:', e);
    return NextResponse.json({ error: 'Could not register student' }, { status: 500 });
  }
}

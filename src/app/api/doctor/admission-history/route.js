import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Return mock data for now
    const data = [
      { month: "Jan", value: 18 },
      { month: "Feb", value: 22 },
      { month: "Mar", value: 15 },
      { month: "Apr", value: 27 },
      { month: "May", value: 30 },
      { month: "Jun", value: 24 }
    ];
    return NextResponse.json(data);
  } catch (e) {
    console.error('Error reading admission history:', e);
    return NextResponse.json({ error: 'Could not read admission history' }, { status: 500 });
  }
}

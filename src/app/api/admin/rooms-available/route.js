import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dbPath = path.join(process.cwd(), 'data', 'db.json');

export async function GET() {
  try {
    const data = JSON.parse(await fs.readFile(dbPath, 'utf8'));
    return NextResponse.json({ available: data.roomsAvailable ?? 0 });
  } catch (e) {
    console.error('Error reading rooms available:', e);
    return NextResponse.json({ error: 'Could not read rooms available' }, { status: 500 });
  }
}

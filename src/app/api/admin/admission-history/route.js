import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dbPath = path.join(process.cwd(), 'data', 'db.json');

export async function GET() {
  try {
    const data = JSON.parse(await fs.readFile(dbPath, 'utf8'));
    return NextResponse.json(data.admissionHistory || []);
  } catch (e) {
    console.error('Error reading admission history:', e);
    return NextResponse.json({ error: 'Could not read admission history' }, { status: 500 });
  }
}

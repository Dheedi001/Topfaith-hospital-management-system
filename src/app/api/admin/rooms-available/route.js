import { promises as fs } from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'db.json');

export async function GET() {
  const data = JSON.parse(await fs.readFile(dbPath, 'utf8'));
  return Response.json({ available: data.roomsAvailable ?? 0 });
}

import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req) {
    try {
        const { user, time, ip, status } = await req.json();
        // Insert login record into the database
        await db.query(
            'INSERT INTO login_history (user, time, ip, status) VALUES (?, ?, ?, ?)',
            [user, time, ip, status]
        );
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

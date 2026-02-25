import { NextResponse } from 'next/server';

export async function POST(req) {
    try {
        const { user, time, ip, status } = await req.json();
        
        // For now, just return success - you can integrate with database later
        // TODO: Integrate with actual database
        
        return NextResponse.json({ success: true });
    } catch (e) {
        console.error('Login error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

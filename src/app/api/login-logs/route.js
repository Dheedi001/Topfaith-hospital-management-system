import { NextResponse } from 'next/server';

export async function POST(req) {
    try {
        const { username, datetime } = await req.json();
        
        // For now, just log and return success
        // TODO: Integrate with actual database
        console.log('Login logged:', { username, datetime });
        
        return NextResponse.json({ success: true });
    } catch (e) {
        console.error('Login log error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

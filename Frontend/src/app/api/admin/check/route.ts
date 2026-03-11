import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:5000';

export async function GET() {
    try {
        const response = await fetch(`${BACKEND_URL}/api/admin/check`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json(
                { error: data.error || 'Failed to check admin status' },
                { status: response.status }
            );
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error('Admin check error:', error);
        return NextResponse.json(
            { error: 'Failed to connect to backend service' },
            { status: 500 }
        );
    }
}
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase';

export async function GET() {
    try {
        const supabase = createSupabaseServerClient();

        const { error } = await supabase
            .from('leads')
            .select('id')
            .limit(1);

        if (error) {
            throw error;
        }

        return NextResponse.json({
            status: 'ok',
            database: 'connected',
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                status: 'error',
                database: 'disconnected',
            },
            { status: 500 }
        );
    }
}
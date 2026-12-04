import { NextResponse } from 'next/server';
import { createSession } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase';

export async function POST(request: Request) {
    try {
        const { pin } = await request.json();

        if (!process.env.INBOX_PIN) {
            throw new Error('Missing INBOX_PIN');
        }

        const ip =
            request.headers.get('x-vercel-forwarded-for')
                ?.split(',')[0].trim() ||
            'unknown';

        const supabase = createSupabaseServerClient();

        // Check rate limit
        const { data: allowed, error: limitError } =
            await supabase.rpc('check_login_attempt', {
                p_ip: ip,
            });

        if (limitError) {
            throw limitError;
        }

        if (!allowed) {
            return NextResponse.json(
                {
                    error: 'Pārāk daudz mēģinājumu. Mēģiniet vēlāk.',
                },
                { status: 429 }
            );
        }

        // Validate PIN
        if (
            typeof pin !== 'string' ||
            pin !== process.env.INBOX_PIN
        ) {
            return NextResponse.json(
                { error: 'Nepareizs PIN kods' },
                { status: 401 }
            );
        }

        // Reset attempts after successful login
        const { error: resetError } = await supabase
            .from('login_attempts')
            .delete()
            .eq('ip_address', ip);

        if (resetError) {
            throw resetError;
        }

        const token = await createSession();

        const response = NextResponse.json({
            success: true,
        });

        response.cookies.set('session', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24,
            path: '/',
        });

        return response;

    } catch (error) {
        console.error('Login failed:', error);

        return NextResponse.json(
            { error: 'Servera kļūda' },
            { status: 500 }
        );
    }
}
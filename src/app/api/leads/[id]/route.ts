import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase';
import { z } from 'zod';

const statusSchema = z.object({
    status: z.enum([
        'new',
        'called',
        'meeting_scheduled',
        'not_relevant',
    ]),
});

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('session')?.value;

        if (!token || !(await verifySession(token))) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const result = statusSchema.safeParse(body);

        if (!result.success || !z.string().uuid().safeParse(id).success) {
            return NextResponse.json(
                { error: 'Nederīgi dati' },
                { status: 400 }
            );
        }

        const supabase = createSupabaseServerClient();

        const { data, error } = await supabase
            .from('leads')
            .update({ status: result.data.status })
            .eq('id', id)
            .select('id, status')
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!data) {
            return NextResponse.json(
                { error: 'Pieteikums nav atrasts' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            lead: data,
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: 'Servera kļūda' },
            { status: 500 }
        );
    }
}
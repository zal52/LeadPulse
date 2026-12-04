import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase';
import { leadSchema } from '@/lib/validation';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { analyzeLead } from '@/lib/ai';
import { sendTelegramMessage } from '@/lib/telegram';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const result = leadSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: 'Invalid lead data' },
                { status: 400 }
            );
        }

        const supabase = createSupabaseServerClient();
const ip =
    request.headers.get('x-vercel-forwarded-for')
        ?.split(',')[0].trim() ||
    'unknown';

const { data: allowed, error: limitError } =
    await supabase.rpc('check_submission_attempt', {
        p_ip: ip,
    });

if (limitError) {
    throw limitError;
}

if (!allowed) {
    return NextResponse.json(
        {
            error: 'Pārāk daudz pieteikumu. Mēģiniet vēlāk.',
        },
        { status: 429 }
    );
}
        const { data, error } = await supabase
            .from('leads')
            .insert(result.data)
            .select('id')
            .single();

        if (error) {
            throw error;
        }

        // Telegram notification
        try {
            await sendTelegramMessage(
                [
                    '🔔 Jauns pieteikums!',
                    '',
                    `Vārds: ${result.data.name}`,
                    `Uzņēmums: ${result.data.company}`,
                    `Nozare: ${result.data.industry}`,
                    `Tālrunis: ${result.data.phone}`,
                    `E-pasts: ${result.data.email}`,
                    `Apgrozījums: ${result.data.monthly_revenue} €`,
                    '',
                    `Mērķis: ${result.data.goal}`,
                ].join('\n')
            );

            const { error: notificationError } = await supabase
                .from('leads')
                .update({ notification_sent: true })
                .eq('id', data.id);

            if (notificationError) {
                console.error(
                    'Notification status update failed:',
                    notificationError.message
                );
            }
        } catch (notificationError) {
            console.error(
                'Telegram notification failed:',
                notificationError instanceof Error
                    ? notificationError.message
                    : 'Unknown error'
            );
        }

        // AI analysis
        try {
            const analysis = await analyzeLead({
                company: result.data.company,
                industry: result.data.industry,
                monthly_revenue: result.data.monthly_revenue,
                goal: result.data.goal,
            });

            const { error: updateError } = await supabase
                .from('leads')
                .update({
                    ai_temperature: analysis.temperature,
                    ai_score: analysis.score,
                    ai_reason: analysis.reason,
                    ai_conversation_starter:
                        analysis.conversation_starter,
                })
                .eq('id', data.id);

            if (updateError) {
                throw updateError;
            }
        } catch (aiError) {
            console.error('AI analysis failed:', aiError);
        }

        return NextResponse.json(
            {
                success: true,
                id: data.id,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: 'Failed to create lead' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('session')?.value;

        if (!token || !(await verifySession(token))) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const supabase = createSupabaseServerClient();

        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        return NextResponse.json({ leads: data });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: 'Servera kļūda' },
            { status: 500 }
        );
    }
}
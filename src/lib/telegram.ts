export async function sendTelegramMessage(
    text: string
): Promise<void> {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
        throw new Error('Missing Telegram configuration');
    }

    const response = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: chatId,
                text,
            }),
            signal: AbortSignal.timeout(10000),
        }
    );

    const data = await response.json();

    if (!response.ok || !data.ok) {
        throw new Error('Failed to send Telegram message');
    }
}
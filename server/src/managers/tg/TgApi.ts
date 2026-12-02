import { config } from '../../constants/config/env';

export class TgApi {
    static async sendMessage(chatId: number, message: string): Promise<void> {
        const { ENABLED, TOKEN } = config.TG_STATISTICS;
        if (!ENABLED || !TOKEN) return;

        try {
            const response = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text: message }),
                redirect: 'error',
                signal: AbortSignal.timeout(10_000),
            });
            const result = await response.json() as { ok?: boolean; error_code?: number };
            if (!response.ok || !result.ok) {
                const code = typeof result.error_code === 'number' ? result.error_code : response.status;
                console.error('Telegram rejected a message', code);
            }
        } catch {
            console.error('Telegram message delivery failed');
        }
    }
}

import OpenAI from 'openai';
import { config } from '../constants/config/env';

let client: OpenAI | undefined;

export function getOpenAIClient() {
    if (!config.OPENAI_API_KEY) {
        throw new Error('OpenAI integration is not configured');
    }
    client ??= new OpenAI({ apiKey: config.OPENAI_API_KEY });
    return client;
}

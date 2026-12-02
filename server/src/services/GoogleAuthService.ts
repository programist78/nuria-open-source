import { OAuth2Client } from 'google-auth-library';
import { config } from '../constants/config/env';
const client = new OAuth2Client();

class GoogleAuthService {
    async verifyGoogleToken(
        googleIdToken?: string | null
    ): Promise<{ email: string; fullName: string }> {
        try {
            if (!googleIdToken) {
                throw new Error('Google ID token is required');
            }
            if (config.GOOGLE_CLIENT_IDS.length === 0) {
                throw new Error('Google sign-in is not configured');
            }
            const ticket = await client.verifyIdToken({
                idToken: googleIdToken,
                audience: config.GOOGLE_CLIENT_IDS,
            });
            const payload = ticket.getPayload();
            if (!payload) throw new Error('Invalid token');
            const payloadEmail = payload.email;
            if (!payloadEmail || payload.email_verified !== true) {
                throw new Error('A verified Google email is required');
            }

            return {
                email: payloadEmail,
                fullName: payload.name || payloadEmail,
            };
        } catch (error) {
            console.error('Error:', error);
            throw error;
        }
    }
}

const googleAuthService = new GoogleAuthService();
export default googleAuthService;

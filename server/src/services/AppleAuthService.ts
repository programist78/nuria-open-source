import appleSignin from 'apple-signin-auth';
import { config } from '../constants/config/env';

class AppleAuthService {
    async verifyAppleToken(appleIdToken?: string | null) {
        try {
            if (!appleIdToken) {
                throw new Error('Apple ID token is required');
            }
            if (!config.APPLE_CLIENT_ID) {
                throw new Error('Apple sign-in is not configured');
            }
            const { email, sub: appleUserId, email_verified } = await appleSignin.verifyIdToken(
                appleIdToken,
                {
                    audience: config.APPLE_CLIENT_ID,
                    ignoreExpiration: false,
                }
            );

            if (!email || (email_verified !== true && email_verified !== 'true')) {
                throw new Error('A verified Apple email is required');
            }
            return { email, appleUserId };
        } catch (err) {
            console.error('Error', err);
            throw err;
        }
    }
}

const appleAuthService = new AppleAuthService();
export default appleAuthService;

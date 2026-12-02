import { NotificationType } from '../../generated/graphql';
import userInfoService from '../../services/UserInfoService';
import { getGoalText } from '../email/getGoalText';

export const getNotificationContent = async (
    type: NotificationType,
    userId?: string
): Promise<{ title: string; body: string }> => {
    try {
        let title: string | null = null;
        let body: string | null = null;
        let goalText = 'reach your goals'; // Default goal text

        // Get user's goal if userId is provided
        if (userId) {
            try {
                const userInfo = await userInfoService.getUserInfo(userId);
                if (userInfo) {
                    goalText = getGoalText(userInfo.goal);
                }
            } catch (error) {
                console.error('Failed to get user goal:', error);
                // Continue with default goal text
            }
        }

        switch (type) {
            case NotificationType.FoodScanned:
                title = 'Food successfully scanned ✅';
                body = 'Click to view the scanned food';
                break;

            case NotificationType.BarcodeScanned:
                title = 'Barcode successfully scanned ✅';
                body = 'Click to view the scanned barcode';
                break;

            case NotificationType.UpdateWeightReminder:
                title = 'Update your current weight to see progress ⚖️';
                body =
                    'A month has passed since the last weight update, tap this notification to update your weight';
                break;

            case NotificationType.TrialEndReminder:
                title = 'Your trial ends in 24 hours ⏳';
                body =
                    "We hope you're enjoying our app! If you have any suggestions, please let us know.";
                break;

            case NotificationType.LogFoodReminder:
                title = 'Log your food through camera, voice or text 📸';
                body = "Don't forget to log your food to track your progress";
                break;

            case NotificationType.SubscriptionDiscount:
                title = 'Get 50% today only - one-time offer 🎁';
                body = 'Unlock a lifetime 50% discount on your subscription';
                break;

            // Campaign #1: NEW USER ONBOARDING
            case NotificationType.Welcome:
                title = 'Ready to start? 🎯';
                body = `Your personal plan to ${goalText} is waiting for you!`;
                break;

            case NotificationType.FirstScanReminder:
                title = 'Quick reminder 📸';
                body = 'Scan your first meal in 30 seconds';
                break;

            case NotificationType.ConsistencyTip:
                title = 'Little secret to stay consistent 💡';
                body = 'Track meals right after eating - it takes just 10 seconds';
                break;

            case NotificationType.WeekComplete:
                title = 'Start your journey with Nuria 🎯';
                body = `Your journey to ${goalText} starts today!`;
                break;

            // Campaign #2: RE-ENGAGEMENT
            case NotificationType.GentleNudge:
                title = 'We miss you! 💚';
                body = 'Your goals are still waiting for you';
                break;

            case NotificationType.GoalReminder:
                title = 'Remember your goal? 🎯';
                body = `Let's get back on track to ${goalText}`;
                break;

            case NotificationType.LastTouch:
                title = "Still there? Let's try again 💪";
                body = "Your goals haven't changed. Ready to start fresh?";
                break;

            case NotificationType.EatingBreakfast:
                title = 'Breakfast time 🍳';
                body = "Don't forget to log your breakfast";
                break;

            case NotificationType.EatingLunch:
                title = 'Lunch time 🍽️';
                body = "Don't forget to log your lunch";
                break;

            case NotificationType.EatingDinner:
                title = 'Dinner time 🍝';
                body = "Don't forget to log your dinner";
                break;

            case NotificationType.EatingSnack:
                title = 'Snack time 🍎';
                body = "Don't forget to log your snack";
                break;

            default:
                throw new Error('Notification type not found');
        }

        return { title, body };
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const shortifyText = (text: string, maxLength: number = 50) => {
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
};

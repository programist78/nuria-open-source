import { EmailTemplateType } from '../../types/email/IEmailCampaign';
import { getGoalText } from './getGoalText';

interface EmailTemplate {
    subject: string;
    textContent: string;
}

/**
 * Get email template based on type
 */
export function getEmailTemplate(
    type: EmailTemplateType,
    userGoal: string
): EmailTemplate {
    const goalText = getGoalText(userGoal);

    switch (type) {
        case EmailTemplateType.WELCOME:
            return getWelcomeEmail(goalText);
        case EmailTemplateType.FIRST_DAY_FOLLOWUP:
            return getFirstDayFollowupEmail();
        case EmailTemplateType.VALUE_AND_TIPS:
            return getValueAndTipsEmail();
        case EmailTemplateType.PROGRESS_CHECK:
            return getProgressCheckEmail(goalText);
        case EmailTemplateType.WEEKLY_SUMMARY:
            return getWeeklySummaryEmail();
        case EmailTemplateType.GENTLE_REMINDER:
            return getGentleReminderEmail();
        case EmailTemplateType.GOAL_FOCUSED_MOTIVATION:
            return getGoalFocusedMotivationEmail(goalText);
        case EmailTemplateType.LAST_PERSONAL_TOUCH:
            return getLastPersonalTouchEmail();
        default:
            throw new Error(`Unknown email template type: ${type}`);
    }
}

// ============================================
// CAMPAIGN #1: NEW USER ONBOARDING
// ============================================

/**
 * Email 1: Welcome (Day 0)
 */
function getWelcomeEmail(goalText: string): EmailTemplate {
    const subject = `Your plan to ${goalText} is ready`;

    const textContent = `
Hey 👋
I'm Sofia. Welcome to Nuria! I know how hard it can be to ${goalText} - trust me, I've struggled with this too. That's why I started using Nuria in the first place.

The cool thing is, your AI nutrition coach has already put together a plan based on what you told us about your goals. It's personalized for you. Want to try it out? Just open the app and scan your next meal 📸 Nuria will analyze it and show you how it fits into your plan. Takes like 10 seconds, seriously.

If you have any questions, just reply to this email. I read all of them 💚
Sofia from Nuria
    `;

    return { subject, textContent };
}

/**
 * Email 2: First Day Follow-up (Day 1)
 */
function getFirstDayFollowupEmail(): EmailTemplate {
    const subject = `Want to see how I track my meals?`;

    const textContent = `
Hey 👋
Sofia here. I wanted to check in and see how things are going with Nuria.

Here's how I track my meals - it literally takes 30 seconds: Open Nuria and tap the camera icon 📸, take a photo of your meal (or scan the barcode), and watch Nuria analyze the nutrition automatically. That's it. Your AI coach tracks everything for you. I love how easy it is - no manual calorie counting, no guessing portion sizes. Nuria does all the heavy lifting.

Give it a try with your next meal. You'll be amazed how accurate it is 🎯
Sofia from Nuria
    `;

    return { subject, textContent };
}

/**
 * Email 3: Value & Tips (Day 3)
 */
function getValueAndTipsEmail(): EmailTemplate {
    const subject = `How I stay consistent with nutrition`;

    const textContent = `
Hey there
Quick question - what's been your biggest challenge with staying consistent?

For me, it used to be forgetting to track or feeling like it took too much time. That's why these 3 habits changed everything: I snap a photo BEFORE I eat (takes 10 seconds and becomes automatic after a few days). I use the barcode scanner for packaged foods - Nuria pulls up everything instantly, no typing. And I check my insights every Monday - seeing my progress keeps me motivated to continue.

Pro tip: Don't aim for perfection. Even tracking 80% of your meals gives you valuable insights about your nutrition patterns. What helps you stay consistent? Hit reply and let me know 💬
Sofia from Nuria
    `;

    return { subject, textContent };
}

/**
 * Email 4: Progress Check (Day 5)
 */
function getProgressCheckEmail(goalText: string): EmailTemplate {
    const subject = `How Nuria helps you ${goalText}`;

    const textContent = `
Hi there
You know what I love most about Nuria? It's not just about counting calories. It's your personal nutrition coach that understands YOUR goal to ${goalText}.

Here's what makes it work for me: Smart tracking that analyzes every meal in seconds with AI. Personalized insights that show exactly what your body needs. Real-time guidance that helps you make better choices throughout the day. Progress tracking that celebrates your wins and keeps you motivated. And you can ask your AI coach anything about nutrition 24/7. I use Nuria because it adapts to my lifestyle, not the other way around. No rigid meal plans. No guilt. Just honest insights that help me stay on track.

Have you checked your nutrition insights yet? Open Nuria and see how your meals are adding up. You might be surprised 📊
Sofia from Nuria
    `;

    return { subject, textContent };
}

/**
 * Email 5: Weekly Summary (Day 7)
 */
function getWeeklySummaryEmail(): EmailTemplate {
    const subject = `What makes Nuria different from other apps`;

    const textContent = `
Hey
It's been a week since you joined Nuria, and I wanted to share something with you. A lot of people think Nuria is "just another calorie counter" - but it's so much more than that.

Here's what makes it different: Full nutrition breakdown - not just calories, but protein, carbs, fats, fiber, sugar, and more. See exactly what your body is getting. AI-powered coach you can ask anything: "Is this meal healthy?", "What should I eat for dinner?", "How can I increase my protein?" - instant answers. Smart insights that show patterns in your eating habits. Learn which foods make you feel energized vs sluggish. Every meal gets a health score - aim to improve it over time without obsessing over numbers. And it's lightning fast - photo scan or barcode, Nuria analyzes everything in seconds. No manual entry needed. Try asking your AI coach a question. You'll be amazed how helpful it is. I use it all the time when I'm meal planning or grocery shopping.

Talk soon
Sofia from Nuria
    `;

    return { subject, textContent };
}

// ============================================
// CAMPAIGN #2: RE-ENGAGEMENT
// ============================================

/**
 * Email 6: Gentle Reminder (Day 14)
 */
function getGentleReminderEmail(): EmailTemplate {
    const subject = `Checking in on your nutrition journey`;

    const textContent = `
Hey
Sofia here. I haven't seen you in Nuria lately, and I wanted to check in. Life gets busy - I get it. Sometimes nutrition tracking falls off the priority list. It happens to all of us (even me!).

But here's what I've learned: consistency beats perfection. Even tracking just one or two meals a day can help you stay aware of your nutrition and make better choices. Your personal nutrition plan is still waiting for you in Nuria. All your data is saved and ready whenever you want to jump back in. No pressure, no judgment. Just letting you know I'm here if you want to give it another shot 💚 What stopped you from tracking? Hit reply and let me know - your feedback helps me understand how to make Nuria better for everyone.

Here when you're ready
Sofia from Nuria
    `;

    return { subject, textContent };
}

/**
 * Email 7: Goal-Focused Motivation (Day 21)
 */
function getGoalFocusedMotivationEmail(goalText: string): EmailTemplate {
    const subject = `I want to help you ${goalText}`;

    const textContent = `
Hi
I know you joined Nuria because you want to ${goalText}. That goal matters. And I genuinely want to help you reach it. Here's the truth: You don't need to be perfect. You don't need to track every single bite. You don't need to spend hours meal prepping. You just need awareness.

That's what Nuria gives you - simple awareness of what you're eating. And that awareness? It's powerful enough to change everything. When I started tracking my nutrition consistently, I was shocked by what I learned: Meals I thought were "healthy" weren't as balanced as I believed. I was eating way less protein than my body needed. Small changes made a massive difference in how I felt. Can I help you discover the same insights? Open Nuria today and track just ONE meal. That's all I'm asking. See what Nuria tells you about your nutrition. You might be surprised. I believe in you. You've got this 💚

Rooting for you
Sofia from Nuria
    `;

    return { subject, textContent };
}

/**
 * Email 8: Last Personal Touch (Day 30)
 */
function getLastPersonalTouchEmail(): EmailTemplate {
    const subject = `One last thing before you go`;

    const textContent = `
Hi
This is my last email to you about Nuria. I understand that maybe now isn't the right time, or maybe Nuria just wasn't what you were looking for. And that's totally okay. But before you go, I want you to know this: Your health journey is worth investing in. Whether it's with Nuria or something else - don't give up on taking care of yourself. Your account will stay active, and you can come back anytime. No strings attached.

One favor before I let you go: Would you mind hitting reply and telling me why Nuria didn't work for you? Your honest feedback would mean so much and help us improve. Maybe it was too complicated? Not enough features? Too time-consuming? Whatever it is - I want to hear it. Thank you for giving Nuria a chance. I hope our paths cross again 💚

Take care of yourself
Sofia from Nuria
    `;

    return { subject, textContent };
}

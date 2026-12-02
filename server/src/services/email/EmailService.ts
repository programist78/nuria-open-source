import { MailtrapClient } from 'mailtrap';
import { config } from '../../constants/config/env';
import { EmailSendData, EmailTemplateType } from '../../types/email/IEmailCampaign';
import { getEmailTemplate } from '../../utils/email/emailTemplates';

class EmailService {
    private client = config.MAILTRAP_API_TOKEN
        ? new MailtrapClient({ token: config.MAILTRAP_API_TOKEN })
        : undefined;
    private fromName = 'Nuria';

    /**
     * Send email using Mailtrap
     */
    async sendEmail(data: EmailSendData): Promise<boolean> {
        try {
            if (!this.client || !config.MAILTRAP_FROM_EMAIL) {
                return false;
            }

            const { subject, textContent } = getEmailTemplate(
                data.emailType,
                data.userGoal
            );

            await this.client.send({
                from: {
                    name: this.fromName,
                    email: config.MAILTRAP_FROM_EMAIL,
                },
                to: [
                    {
                        email: data.to,
                    },
                ],
                ...(config.MAILTRAP_REPLY_TO_EMAIL && {
                    reply_to: { email: config.MAILTRAP_REPLY_TO_EMAIL, name: this.fromName },
                }),
                subject,
                // html: finalHtmlContent,
                text: textContent,
                category: 'User Engagement',
                // Mailtrap auto-adds unsubscribe link
                custom_variables: {
                    user_id: data.userId || '',
                    email_type: data.emailType,
                },
            });

            console.log(
                `Email sent successfully: ${data.emailType} to ${data.to}`
            );

            return true;
        } catch (error) {
            console.error(
                `Failed to send email: ${data.emailType} to ${data.to}`,
                error
            );
            return false;
        }
    }

    /**
     * Send bulk emails (for batch campaigns)
     */
    async sendBulkEmails(emails: EmailSendData[]): Promise<void> {
        const promises = emails.map((emailData) => this.sendEmail(emailData));
        await Promise.all(promises);
    }
}

export default new EmailService();

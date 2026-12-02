import type { Agenda } from 'agenda';
import emailMarketingStatService from '../../services/EmailMarketingStatService';

/**
 * Track email conversions (emails sent 24-48h ago → trial)
 * Runs daily at 23:00
 */
async function trackEmailConversions(): Promise<void> {
    console.log('📊 Running trackEmailConversions job...');
    await emailMarketingStatService.trackEmailConversions();
}

export default function emailAnalyticsDefinitions(agenda: Agenda) {
    agenda.define('trackEmailConversions', trackEmailConversions);

    console.log('✅ Email analytics jobs defined');
}

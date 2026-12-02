import Agenda from 'agenda';
import statisticDefinitions from './statisticDefinitions';
import notificationDefinitions from './notificationDefinitions';
import notificationCampaignDefinitions from './notificationCampaignDefinitions';
import notificationAnalyticsDefinitions from './notificationAnalyticsDefinitions';
import emailCampaignDefinitions from './emailCampaignDefinitions';
import emailAnalyticsDefinitions from './emailAnalyticsDefinitions';

const definitions = [
    statisticDefinitions,
    notificationDefinitions,
    notificationCampaignDefinitions,
    notificationAnalyticsDefinitions,
    emailCampaignDefinitions,
    emailAnalyticsDefinitions,
];

const allDefinitions = (agenda: Agenda) => {
    definitions.forEach((definition) => definition(agenda));
};

export default allDefinitions;

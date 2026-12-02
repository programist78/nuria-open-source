import { Goal } from '../../generated/graphql';

/**
 * Convert Goal enum to human-readable text
 */
export function getGoalText(goal: string): string {
    switch (goal) {
        case Goal.LoseWeight:
            return 'reach ideal weight';
        case Goal.GainWeight:
            return 'build muscle';
        case Goal.MaintainWeight:
            return 'stay healthy';
        default:
            return 'reach your goal';
    }
}

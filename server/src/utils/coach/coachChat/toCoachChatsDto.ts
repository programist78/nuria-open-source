import { CoachChat } from "../../../generated/graphql";
import { ICoachChat } from "../../../types/coach/ICoachChat";

export const toCoachChatsDto = (coachChats: ICoachChat[]): CoachChat[] => {
    return coachChats.map((coachChat) => {
        return {
            id: coachChat._id.toString(),
            userId: coachChat.userId.toString(),
            title: coachChat.title,
            createdAt: coachChat.createdAt,
        };
    });
};
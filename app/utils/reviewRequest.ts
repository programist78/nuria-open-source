import { useUserStore } from "@/store/useUserStore";
import { setUserData } from "@/store/useUserStore";
import { changeUserMutation } from "@/api/changeUser";
import { toggleShowRatingModal } from "@/store/useHomeDataStore";

const DAYS_BETWEEN_REVIEWS = 7;

export const checkAndRequestReview = async (): Promise<boolean> => {
  try {
    const user = useUserStore.getState().user;

    if (!user) {
      console.log("Review check: No user found");
      return false;
    }

    const lastReviewRequestedAt = user.lastReviewRequestedAt;

    if (!lastReviewRequestedAt) {
      return await requestReviewAndUpdate();
    }

    const lastReviewDate = new Date(lastReviewRequestedAt);
    const now = new Date();
    const daysSinceLastReview = Math.floor(
      (now.getTime() - lastReviewDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceLastReview >= DAYS_BETWEEN_REVIEWS) {
      return await requestReviewAndUpdate();
    }

    console.log(
      `Review check: Only ${daysSinceLastReview} days since last review request. Need ${DAYS_BETWEEN_REVIEWS} days.`
    );
    return false;
  } catch (error) {
    console.error("Error checking review request:", error);
    return false;
  }
};

const requestReviewAndUpdate = async (): Promise<boolean> => {
  try {
    toggleShowRatingModal(true);

    await updateLastReviewRequestedAt();

    return true;
  } catch (error) {
    console.error("Error requesting review:", error);
    return false;
  }
};

const updateLastReviewRequestedAt = async (): Promise<void> => {
  try {
    const now = new Date().toISOString();

    const response = await changeUserMutation({
      input: {
        lastReviewRequestedAt: now,
      },
    });
    console.log("response from changeUserMutation", response);

    const currentUser = useUserStore.getState().user;
    if (currentUser) {
      setUserData({
        ...currentUser,
        lastReviewRequestedAt: now,
      });
    }

    console.log("Updated lastReviewRequestedAt to:", now);
  } catch (error) {
    console.error("Error updating lastReviewRequestedAt:", error);
  }
};

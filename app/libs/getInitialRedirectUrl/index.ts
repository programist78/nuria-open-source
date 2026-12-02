import { ROUTES, RouteType } from "@/const/routes";
import { UserType } from "@/types/shared";
import { UserInfoType } from "@/api/getUserInfo";
import match from "@/utils/matcher";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import { useUserStore } from "@/store/useUserStore";

type User = {
  userData: UserType | null;
  userInfo: UserInfoType | null;
};

const getInitialRedirectUrl = ({ userData, userInfo }: User) => {
  const hasActiveSubscription = useRevenueCatStore.getState().subscriptions.length > 0;
  const isRevenueCatInitialized = useRevenueCatStore.getState().isInitialized;
  const hasManualSubscription = useUserStore.getState().user?.isManualSubscription === true;
  
  const redirectUrl = match<User, RouteType>({ userData, userInfo })
    .with({ userData: null }, () => ROUTES.getStarted)
    .when(
      ({ userData, userInfo }) => Boolean(userData) && Boolean(userInfo),
      () => {
        // If user is logged in but RevenueCat is not initialized yet, wait
        if (!isRevenueCatInitialized) {
          console.log("⏳ RevenueCat not initialized yet, waiting...");
          return ROUTES.home; // Will be checked later by middleware/guards
        }
        
        // If user has manual subscription, go to home
        if (hasManualSubscription) {
          console.log("✅ User has manual subscription, redirecting to home");
          return ROUTES.home;
        }
        
        // If user has subscription, go to home
        if (hasActiveSubscription) {
          console.log("✅ User has subscription, redirecting to home");
          return ROUTES.home;
        }
        
        // No subscription - redirect to paywall
        console.log("❌ No subscription, redirecting to paywall");
        return ROUTES.onboardingPaywall;
      }
    )
    .otherwise(() => ROUTES.getStarted);

  return redirectUrl;
};

export default getInitialRedirectUrl;

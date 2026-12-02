import { t } from "@/const/translations";

export const getActivityTypes = () => [
  { id: "running", name: t("running"), icon: "🏃", enumValue: "RUNNING" },
  { id: "walking", name: t("walking"), icon: "🚶", enumValue: "WALKING" },
  { id: "cycling", name: t("cycling"), icon: "🚴", enumValue: "CYCLING" },
  { id: "swimming", name: t("swimming"), icon: "🏊", enumValue: "SWIMMING" },
  { id: "yoga", name: t("yoga"), icon: "🧘", enumValue: "YOGA" },
  { id: "gym", name: t("gymWorkout"), icon: "💪", enumValue: "GYM_WORKOUT" },
  { id: "dancing", name: t("dancing"), icon: "💃", enumValue: "DANCING" },
  { id: "hiking", name: t("hiking"), icon: "🥾", enumValue: "HIKING" },
];
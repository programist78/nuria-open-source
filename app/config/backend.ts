export const backendUrl = (process.env.EXPO_PUBLIC_BACKEND_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");

export const isLocalDemoLoginEnabled =
  __DEV__ &&
  process.env.EXPO_PUBLIC_ENABLE_LOCAL_DEMO_LOGIN === "true" &&
  /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(backendUrl);

import { Dispatch, SetStateAction } from "react";
import Purchases from "react-native-purchases";
import { AuthMethod } from "@/api/authThrowThirdParty";

type AuthThrowThirdPartyFunction = (
  params: {
    input:
      | { appleIdToken: string; authMethod: AuthMethod }
      | { googleIdToken: string; authMethod: AuthMethod };
  },
  setLoading: Dispatch<SetStateAction<boolean>>
) => Promise<any>;

interface BaseAuthParams {
  token: string;
  authMethod: AuthMethod;
  setLoading: Dispatch<SetStateAction<boolean>>;
  authThrowThirdParty: AuthThrowThirdPartyFunction;
}

async function authenticateWithThirdParty({
  token,
  authMethod,
  setLoading,
  authThrowThirdParty,
}: BaseAuthParams) {
  setLoading(true);

  const response = await authThrowThirdParty(
    {
      input:
        authMethod === "APPLE"
          ? { appleIdToken: token, authMethod }
          : { googleIdToken: token, authMethod },
    },
    setLoading
  );

  if (response?.authThrowThirdParty?.user?.id) {
    await Purchases.logIn(response.authThrowThirdParty.user.id);
  }

  return response;
}

export async function handleSignIn({
  token,
  authMethod,
  setLoading,
  authThrowThirdParty,
  onSuccess,
}: BaseAuthParams & {
  onSuccess: (response: any) => Promise<void>;
}) {
  try {
    setLoading(true);

    const response = await authenticateWithThirdParty({
      token,
      authMethod,
      setLoading,
      authThrowThirdParty,
    });

    // Wait a bit for RevenueCat to sync
    await new Promise((resolve) => setTimeout(resolve, 1000));

    await onSuccess(response);
  } catch (error) {
    console.error("Error during sign in:", error);
    throw error;
  } finally {
    setLoading(false);
  }
}

export async function handleSignUp({
  token,
  authMethod,
  setLoading,
  authThrowThirdParty,
  onSuccess,
}: BaseAuthParams & {
  onSuccess: (response: any) => Promise<void>;
}) {
  try {
    setLoading(true);

    const response = await authenticateWithThirdParty({
      token,
      authMethod,
      setLoading,
      authThrowThirdParty,
    });

    await new Promise((resolve) => setTimeout(resolve, 500));

    await onSuccess(response);
  } catch (error) {
    console.error("Error during sign up:", error);
    throw error;
  } finally {
    setLoading(false);
  }
}

import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type CheckAffiliateCodeInput = {
  referralCode: string;
};

const CHECK_AFFILIATE_CODE = gql`
  mutation CheckAffiliateCode($referralCode: String!) {
    checkAffiliateCode(referralCode: $referralCode)
  }
`;

export const checkAffiliateCodeMutation = async (variables:CheckAffiliateCodeInput) => {
  try {
    const response = await MUTATE({
      mutation: CHECK_AFFILIATE_CODE,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error changing notification:", error);
    throw error;
  }
};

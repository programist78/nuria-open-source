import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";

export const SEND_FEEDBACK = gql`
  mutation SendFeedback($input: SendFeedbackInput!) {
    sendFeedback(input: $input)
  }
`;

export interface SendFeedbackResponseType {
  sendFeedback: boolean;
}

export interface SendFeedbackInputType {
  input: {
    feedback: string;
    stars: number;
  };
}

export const sendFeedbackMutation = (variables: SendFeedbackInputType) =>
  MUTATE<SendFeedbackResponseType, SendFeedbackInputType>({
    mutation: SEND_FEEDBACK,
    variables,
    fetchPolicy: "no-cache",
  });

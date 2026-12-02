import { addBarcodedFoodReviewMutation, type ReviewInputType } from "./addBarcodedFoodReview";
import { addScannedFoodReviewMutation } from "./addScannedFoodReview";

export async function submitFoodReview(
  type: "scanned" | "barcoded",
  id: string,
  review: ReviewInputType
): Promise<void> {
  if (type === "scanned") {
    await addScannedFoodReviewMutation({ input: { scannedFoodId: id, review } });
    return;
  }
  await addBarcodedFoodReviewMutation({ input: { barcodedFoodId: id, review } });
}

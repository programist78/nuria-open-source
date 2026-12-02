import { useEffect, useState } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Star } from "lucide-react-native";
import Toast from "react-native-toast-message";
import Colors from "@/constants/colors";
import Text from "@/components/Text";
import { t } from "@/const/translations";
import { ReviewType } from "@/api/getHomeStatisticByDay";
import { addScannedFoodReviewMutation } from "@/api/addScannedFoodReview";
import { addBarcodedFoodReviewMutation } from "@/api/addBarcodedFoodReview";
import FeedbackModal from "./FeedbackModal";

interface FoodReviewProps {
  review: ReviewType | undefined;
  type: "scanned" | "barcoded";
  id?: string;
}

export const FEEDBACK_OPTIONS = [
  t('feedbackOptionOne'),
  t('feedbackOptionTwo'),
  t('feedbackOptionThree'),
  t('feedbackOptionFour'),
];

export default function FoodReview({ review, type, id }: FoodReviewProps) {
  const [rating, setRating] = useState(review?.stars || 0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [hasSentRating, setHasSentRating] = useState(false);

  const showReview = !review?.stars && !hasSentRating;

  const handleStarPress = async (selectedRating: number) => {
    setRating(selectedRating);

    try {
      if (!id) return;

      if (type === "scanned") {
        const result = await addScannedFoodReviewMutation({
          input: {
            scannedFoodId: id,
            review: { stars: selectedRating },
          },
        });

        console.log("response from addScannedFoodReviewMutation", result);
      } else {
        const result = await addBarcodedFoodReviewMutation({
          input: {
            barcodedFoodId: id,
            review: { stars: selectedRating },
          },
        });

        console.log("response from addBarcodedFoodReviewMutation", result);
      }
    } catch (error) {
      console.error("Error while sending stars review", error);
    }

    if (selectedRating < 5) {
      setShowFeedback(true);
    } else {
      Toast.show({
        type: "success",
        text1: "Thank you! It will help improve results",
        position: "top",
        visibilityTime: 2000,
      });
    }

    setHasSentRating(true);
  };

  useEffect(() => {
    if (review?.stars) {
      setHasSentRating(true);
      setRating(review.stars);
    }
  }, [review?.stars]);

  // if (!showReview) return null;

  return (
    <>
    {showReview &&
      <View style={styles.container}>
        <Text style={styles.title}>{t("rateResults")}</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable key={star} onPress={() => handleStarPress(star)}>
              <Star
                size={20}
                color={star <= rating ? Colors.primary : Colors.text}
                fill={star <= rating ? Colors.primary : "transparent"}
                strokeWidth={star <= rating ? 0 : 2}
              />
            </Pressable>
          ))}
        </View>
      </View>}

      <FeedbackModal
        visible={showFeedback}
        rating={rating}
        type={type}
        id={id}
        onClose={() => setShowFeedback(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 2,
    marginTop: 8,
    marginBottom: 6,
    marginHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 8,
  },
});

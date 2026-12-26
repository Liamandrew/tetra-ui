import { useState } from "react";
import { Rating } from "@/components/ui/rating";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const LABELS = ["Tap to rate", "Poor", "Fair", "Good", "Great", "Excellent"];

export function RatingPreview() {
  const [rating, setRating] = useState(4);
  return (
    <Stack className="items-center gap-10">
      <Stack className="items-center" gap="xs">
        <Rating
          accessibilityLabel="Your rating"
          onValueChange={setRating}
          size="lg"
          value={rating}
        />
        <Text className="text-muted-foreground text-sm">{LABELS[rating]}</Text>
      </Stack>
      <Stack className="items-center" direction="row" gap="sm">
        <Rating
          accessibilityLabel="Average rating"
          readOnly
          size="sm"
          value={4.6}
        />
        <Text className="text-sm font-medium">4.6</Text>
        <Text className="text-muted-foreground text-sm">128 reviews</Text>
      </Stack>
    </Stack>
  );
}

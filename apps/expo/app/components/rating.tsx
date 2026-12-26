import { ShieldIcon } from "@repo/tetra-ui/components/icons";
import {
  Rating,
  RatingItem,
  RatingItemIcon,
} from "@repo/tetra-ui/components/rating";
import { Stack } from "@repo/tetra-ui/components/stack";
import { RatingPreview } from "@/components/previews";
import { ScreenHero, ScreenScrollView } from "@/components/screen";

export default function RatingScreen() {
  return (
    <ScreenScrollView>
      <ScreenHero className="bg-background">
        <RatingPreview />
      </ScreenHero>
      <ScreenHero className="bg-background">
        <Stack gap="lg">
          {(["sm", "default", "lg"] as const).map((size) => (
            <Rating defaultValue={2.5} key={size} size={size} />
          ))}
          <Rating clearable defaultValue={3} />
          <Rating defaultValue={3} disabled />
          <Rating invalid />
          <Rating defaultValue={2} max={3}>
            {[1, 2, 3].map((value) => (
              <RatingItem key={value} value={value}>
                <RatingItemIcon className="text-info">
                  <ShieldIcon />
                </RatingItemIcon>
              </RatingItem>
            ))}
          </Rating>
        </Stack>
      </ScreenHero>
    </ScreenScrollView>
  );
}

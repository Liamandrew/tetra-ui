import { MediaScrubberPreview } from "@/components/previews";
import { ScreenHero } from "@/components/screen";

export default function MediaScrubberScreen() {
  return (
    <ScreenHero className="bg-background">
      <MediaScrubberPreview />
    </ScreenHero>
  );
}

import { CardPreview } from "@/components/previews";
import { ScreenHero, ScreenScrollView } from "@/components/screen";

export default function CardScreen() {
  return (
    <ScreenScrollView>
      <ScreenHero className="items-stretch">
        <CardPreview />
      </ScreenHero>
    </ScreenScrollView>
  );
}

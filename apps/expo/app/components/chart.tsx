import { ChartPreview } from "@/components/previews";
import { ScreenHero } from "@/components/screen";

export default function ChartScreen() {
  return (
    <ScreenHero className="bg-background">
      <ChartPreview />
    </ScreenHero>
  );
}

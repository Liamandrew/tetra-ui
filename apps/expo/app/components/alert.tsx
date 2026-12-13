import { AlertPreview } from "@/components/previews";
import { ScreenScrollView } from "@/components/screen";

export default function AlertScreen() {
  return (
    <ScreenScrollView className="bg-background" contentContainerClassName="p-4">
      <AlertPreview />
    </ScreenScrollView>
  );
}

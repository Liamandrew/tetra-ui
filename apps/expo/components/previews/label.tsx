import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";

export function LabelPreview() {
  return (
    <Stack className="w-full" gap="sm">
      <Label>Display name</Label>
      <TextInput accessibilityLabel="Display name" defaultValue="Alex Rivera" />
      <Text className="text-muted-foreground text-sm">
        This name appears beside your comments.
      </Text>
    </Stack>
  );
}

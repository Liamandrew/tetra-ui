import { View } from "nitro-ui-renderer";
import { Separator } from "@/components/ui/separator";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function SeparatorPreview() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Text className="font-semibold">tetra-ui for NitroUI</Text>
        <Text className="text-muted-foreground text-sm">
          Native UIKit and Android components styled with Uniwind.
        </Text>
        <Separator />
        <Stack className="h-6 items-center" direction="row" gap="md">
          <Text className="text-sm">Docs</Text>
          <Separator orientation="vertical" />
          <Text className="text-sm">Registry</Text>
          <Separator orientation="vertical" />
          <Text className="text-sm">GitHub</Text>
        </Stack>
      </Stack>

      <View className="flex flex-col gap-2">
        <Text className="text-muted-foreground text-xs">THICK</Text>
        <Separator thickness="thick" />
      </View>
    </Stack>
  );
}

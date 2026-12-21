import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function SliderPreview() {
  const [volume, setVolume] = useState(50);
  const [brightness, setBrightness] = useState(75);

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Stack className="justify-between" direction="row">
          <Label>Volume</Label>
          <Text className="text-muted-foreground text-sm">{`${volume}%`}</Text>
        </Stack>
        <Slider
          max={100}
          min={0}
          onValueChange={setVolume}
          step={1}
          value={volume}
        />
      </Stack>

      <Stack gap="sm">
        <Stack className="justify-between" direction="row">
          <Label>Brightness (step 25)</Label>
          <Text className="text-muted-foreground text-sm">{`${brightness}%`}</Text>
        </Stack>
        <Slider
          max={100}
          min={0}
          onValueChange={setBrightness}
          step={25}
          value={brightness}
        />
      </Stack>

      <Stack gap="sm">
        <Label>Disabled</Label>
        <Slider disabled max={100} min={0} value={40} />
      </Stack>
    </Stack>
  );
}

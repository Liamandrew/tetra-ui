import { useState } from "react";
import {
  ComponentBehaviourSheet,
  ComponentBehaviourSwitch,
} from "@/components/component-behaviour";
import { ButtonPreview } from "@/components/previews";
import { ScreenScrollView } from "@/components/screen";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { ChevronRightIcon } from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const sizes = [
  { label: "Small", size: "sm", icon: "icon-sm" },
  { label: "Default", size: "default", icon: "icon" },
  { label: "Large", size: "lg", icon: "icon-lg" },
] as const;

export default function ButtonScreen() {
  const [disabled, setDisabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState("default");

  return (
    <>
      <ScreenScrollView contentContainerClassName="items-center gap-8 p-4 pb-28">
        <Stack className="bg-background w-full items-center rounded-2xl p-4">
          <ButtonPreview busy={busy} disabled={disabled} />
        </Stack>
        <Stack className="w-full max-w-sm" gap="md">
          <Text className="font-semibold">Sizes</Text>
          {sizes.map(({ label, size, icon }) => (
            <Stack className="items-center" direction="row" gap="sm" key={size}>
              <Button
                accessibilityState={{ selected: size === selected }}
                busy={busy}
                className="flex-1"
                disabled={disabled}
                onPress={() => setSelected(size)}
                size={size}
                variant={size === selected ? "default" : "outline"}
              >
                <ButtonText>{label}</ButtonText>
              </Button>
              <Button
                accessibilityLabel={`Select ${label} size`}
                busy={busy}
                disabled={disabled}
                onPress={() => setSelected(size)}
                size={icon}
                variant="outline"
              >
                <ButtonIcon>
                  <ChevronRightIcon />
                </ButtonIcon>
              </Button>
            </Stack>
          ))}
        </Stack>
      </ScreenScrollView>

      <ComponentBehaviourSheet>
        <ComponentBehaviourSwitch onValueChange={setDisabled} value={disabled}>
          Disabled
        </ComponentBehaviourSwitch>
        <ComponentBehaviourSwitch onValueChange={setBusy} value={busy}>
          Busy
        </ComponentBehaviourSwitch>
      </ComponentBehaviourSheet>
    </>
  );
}

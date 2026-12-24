import { useState } from "react";
import { Button, ButtonIcon } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Stack } from "@/components/ui/stack";

export function ProgressExample() {
  const [step, setStep] = useState(3);
  return (
    <Stack className="w-full items-center" gap="2xl">
      <Progress
        accessibilityLabel="Onboarding"
        max={5}
        value={step}
        variant="ring"
      >
        <ProgressValue />
      </Progress>
      <Progress max={5} value={step} variant="steps">
        <ProgressLabel>Step {step} of 5</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress max={5} value={step}>
        <ProgressLabel>Onboarding</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Stack direction="row" gap="md">
        <Button
          accessibilityLabel="Previous step"
          disabled={step === 0}
          onPress={() => setStep(step - 1)}
          size="icon"
          variant="outline"
        >
          <ButtonIcon>
            <ChevronLeftIcon />
          </ButtonIcon>
        </Button>
        <Button
          accessibilityLabel="Next step"
          disabled={step === 5}
          onPress={() => setStep(step + 1)}
          size="icon"
          variant="outline"
        >
          <ButtonIcon>
            <ChevronRightIcon />
          </ButtonIcon>
        </Button>
      </Stack>
    </Stack>
  );
}

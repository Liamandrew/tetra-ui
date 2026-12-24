import { Badge } from "@repo/tetra-ui/components/badge";
import { Button, ButtonText } from "@repo/tetra-ui/components/button";
import { Stack } from "@repo/tetra-ui/components/stack";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperRail,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  useStepperItem,
} from "@repo/tetra-ui/components/stepper";
import { type ReactNode, useState } from "react";
import { StepperPreview } from "@/components/previews";
import { ScreenHero, ScreenScrollView } from "@/components/screen";

export default function StepperScreen() {
  return (
    <ScreenScrollView>
      <ScreenHero className="bg-background">
        <StepperPreview />
      </ScreenHero>
      <ScreenHero className="bg-background">
        <FormStepper />
      </ScreenHero>
      <ScreenHero className="bg-muted">
        <Stack className="w-full gap-12">
          {(["sm", "default", "lg"] as const).map((size) => (
            <Stepper
              defaultValue={2}
              direction="horizontal"
              key={size}
              size={size}
            >
              {["Cart", "Payment", "Review"].map((title) => (
                <StepperItem key={title}>
                  <StepperRail>
                    <StepperIndicator />
                    <StepperTitle className="ml-2">{title}</StepperTitle>
                    <StepperSeparator />
                  </StepperRail>
                </StepperItem>
              ))}
            </Stepper>
          ))}
          <Stepper defaultValue={3} direction="horizontal" size="sm">
            {["a", "b", "c", "d", "e"].map((id) => (
              <StepperItem key={id}>
                <StepperRail>
                  <StepperIndicator className="size-3">{null}</StepperIndicator>
                  <StepperSeparator className="mx-1" />
                </StepperRail>
              </StepperItem>
            ))}
          </Stepper>
        </Stack>
      </ScreenHero>
    </ScreenScrollView>
  );
}

const FORM = [
  { description: "Where should we send it?", title: "Address" },
  { description: "Standard is free", title: "Delivery" },
  { description: "Card or bank transfer", title: "Payment" },
];

/** Only the title is pressable, so the open step can hold its own controls. */
function FormStepper() {
  const [step, setStep] = useState(2);
  return (
    <Stepper onValueChange={setStep} value={step}>
      {FORM.map(({ description, title }, index) => (
        <StepperItem disabled={index + 1 > step} key={title}>
          <StepperRail>
            <StepperIndicator />
            <StepperSeparator />
          </StepperRail>
          <StepperContent className="gap-3">
            <StepperTrigger className="flex-none items-center justify-between">
              <StepperTitle>{title}</StepperTitle>
              <DoneBadge />
            </StepperTrigger>
            <StepperPanel>
              <StepperDescription>{description}</StepperDescription>
              <Button onPress={() => setStep(step + 1)} size="sm">
                <ButtonText>Continue</ButtonText>
              </Button>
            </StepperPanel>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  );
}

function DoneBadge() {
  const { status } = useStepperItem();
  return status === "done" ? <Badge variant="secondary">Edit</Badge> : null;
}

function StepperPanel({ children }: { children: ReactNode }) {
  const { status } = useStepperItem();
  return status === "current" ? <Stack gap="md">{children}</Stack> : null;
}

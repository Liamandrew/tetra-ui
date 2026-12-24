import { useState } from "react";
import { BellIcon, MailIcon, ShieldIcon } from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperIndicatorIcon,
  StepperItem,
  StepperRail,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const DELIVERY = [
  { description: "We have your order", title: "Placed" },
  { description: "Leaving the warehouse today", title: "Packed" },
  { description: "Arrives before 6 pm", title: "Out for delivery" },
  { description: "Left at your front door", title: "Delivered" },
];

const SETUP = [
  { icon: <MailIcon />, title: "Email" },
  { icon: <ShieldIcon />, title: "Security" },
  { icon: <BellIcon />, title: "Alerts" },
];

export function StepperPreview() {
  const [step, setStep] = useState(2);
  return (
    <Stack className="w-full gap-12">
      <Stepper direction="horizontal" onValueChange={setStep} value={step}>
        {SETUP.map(({ icon, title }) => (
          <StepperItem key={title}>
            <StepperTrigger>
              <StepperRail>
                <StepperIndicator>
                  <StepperIndicatorIcon>{icon}</StepperIndicatorIcon>
                </StepperIndicator>
                <StepperSeparator />
              </StepperRail>
              <StepperContent>
                <StepperTitle>{title}</StepperTitle>
              </StepperContent>
            </StepperTrigger>
          </StepperItem>
        ))}
      </Stepper>

      <Stepper defaultValue={3}>
        {DELIVERY.map(({ description, title }) => (
          <StepperItem key={title}>
            <StepperTrigger>
              <StepperRail>
                <StepperIndicator />
                <StepperSeparator />
              </StepperRail>
              <StepperContent>
                <StepperTitle>{title}</StepperTitle>
                <StepperDescription>{description}</StepperDescription>
              </StepperContent>
            </StepperTrigger>
          </StepperItem>
        ))}
      </Stepper>
    </Stack>
  );
}

import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@/components/ui/otp-input";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function OTPInputPreview() {
  const [code, setCode] = useState("");

  return (
    <Stack className="items-center" gap="md">
      <Label>Enter 6-digit verification code</Label>
      <OTPInput maxLength={6} onChangeText={setCode} value={code}>
        <OTPInputGroup>
          <OTPInputSlot index={0} />
          <OTPInputSlot index={1} />
          <OTPInputSlot index={2} />
        </OTPInputGroup>
        <OTPInputSeparator />
        <OTPInputGroup>
          <OTPInputSlot index={3} />
          <OTPInputSlot index={4} />
          <OTPInputSlot index={5} />
        </OTPInputGroup>
      </OTPInput>
      <Text className="text-muted-foreground text-sm">
        {code ? `Entered: ${code}` : "Tap any box to enter a code"}
      </Text>
    </Stack>
  );
}

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Stack } from "@/components/ui/stack";

export function PasswordInputPreview() {
  const [password, setPassword] = useState("");

  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Label>Password</Label>
        <PasswordInput
          onChangeText={setPassword}
          placeholder="Enter password"
          value={password}
        />
      </Stack>

      <Stack gap="xs">
        <Label>Invalid</Label>
        <PasswordInput invalid placeholder="Weak password" />
      </Stack>
    </Stack>
  );
}

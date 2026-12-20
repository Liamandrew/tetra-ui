import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { TextInput } from "@/components/ui/text-input";

export function LabelPreview() {
  const [email, setEmail] = useState("");

  return (
    <Stack gap="xs">
      <Label>Email address</Label>
      <TextInput
        onChangeText={setEmail}
        placeholder="ada@example.com"
        value={email}
      />
    </Stack>
  );
}

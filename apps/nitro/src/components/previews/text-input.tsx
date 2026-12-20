import { useState } from "react";
import { MailIcon, SearchIcon } from "@/components/ui/icons";
import { InputAddon, InputAddonIcon } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { TextInput } from "@/components/ui/text-input";

export function TextInputPreview() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Label>Default</Label>
        <TextInput
          onChangeText={setName}
          placeholder="Ada Lovelace"
          value={name}
        />
      </Stack>

      <Stack gap="xs">
        <Label>With leading icon</Label>
        <TextInput
          onChangeText={setEmail}
          placeholder="ada@example.com"
          value={email}
        >
          <InputAddon align="inline-start">
            <InputAddonIcon>
              <MailIcon />
            </InputAddonIcon>
          </InputAddon>
        </TextInput>
      </Stack>

      <Stack gap="xs">
        <Label>Invalid</Label>
        <TextInput invalid placeholder="Invalid input">
          <InputAddon align="inline-start">
            <InputAddonIcon>
              <SearchIcon />
            </InputAddonIcon>
          </InputAddon>
        </TextInput>
      </Stack>

      <Stack gap="xs">
        <Label>Disabled</Label>
        <TextInput disabled placeholder="Disabled input" />
      </Stack>
    </Stack>
  );
}

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { CheckIcon } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";

export function AvatarPreview() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Label>Sizes</Label>
        <Stack className="items-center" direction="row" gap="md">
          <Avatar size="sm">
            <AvatarFallback>SM</AvatarFallback>
          </Avatar>
          <Avatar size="default">
            <AvatarFallback>MD</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>LG</AvatarFallback>
          </Avatar>
        </Stack>
      </Stack>

      <Stack gap="sm">
        <Label>With badge</Label>
        <Stack className="items-center" direction="row" gap="md">
          <Avatar size="lg">
            <AvatarFallback>AL</AvatarFallback>
            <AvatarBadge>
              <CheckIcon />
            </AvatarBadge>
          </Avatar>
          <Avatar size="default">
            <AvatarFallback>GT</AvatarFallback>
            <AvatarBadge className="bg-success" />
          </Avatar>
        </Stack>
      </Stack>

      <Stack gap="sm">
        <Label>Group</Label>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>GH</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>MH</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      </Stack>
    </Stack>
  );
}

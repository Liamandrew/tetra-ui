import { Badge, BadgeIcon, BadgeText } from "@/components/ui/badge";
import { BadgeCheckIcon, CircleAlertIcon } from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";

export function BadgePreview() {
  return (
    <Stack gap="md">
      <Stack className="flex-wrap" direction="row" gap="sm">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
      </Stack>

      <Stack className="flex-wrap" direction="row" gap="sm">
        <Badge>
          <BadgeIcon>
            <BadgeCheckIcon />
          </BadgeIcon>
          <BadgeText>Verified</BadgeText>
        </Badge>
        <Badge variant="destructive">
          <BadgeIcon>
            <CircleAlertIcon />
          </BadgeIcon>
          <BadgeText>Error</BadgeText>
        </Badge>
      </Stack>
    </Stack>
  );
}

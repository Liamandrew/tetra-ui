import { useState } from "react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from "@/components/ui/alert";
import { Button, ButtonText } from "@/components/ui/button";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";

export function AlertPreview() {
  const [offline, setOffline] = useState(true);
  return (
    <Stack className="w-full" gap="md">
      <Alert variant="success">
        <AlertIcon>
          <CircleCheckIcon />
        </AlertIcon>
        <AlertTitle>Profile saved</AlertTitle>
        <AlertDescription>
          Your new display name is visible to the team.
        </AlertDescription>
      </Alert>

      <Alert variant="destructive">
        <AlertIcon>
          <CircleAlertIcon />
        </AlertIcon>
        <AlertTitle>Card declined</AlertTitle>
        <AlertDescription>
          Try another card or contact your bank.
        </AlertDescription>
      </Alert>

      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlertIcon />
        </AlertIcon>
        <AlertTitle>Storage almost full</AlertTitle>
        <AlertDescription>
          You have 1 GB left on your 10 GB plan.
        </AlertDescription>
      </Alert>

      <Alert variant="info">
        <AlertIcon>
          <InfoIcon />
        </AlertIcon>
        <AlertTitle>Maintenance tonight</AlertTitle>
        <AlertDescription>Sync will pause from 9 to 10 pm.</AlertDescription>
      </Alert>

      <Alert>
        <AlertIcon>
          <InfoIcon />
        </AlertIcon>
        <AlertTitle>{offline ? "Offline mode" : "Back online"}</AlertTitle>
        <AlertDescription>
          {offline
            ? "Edits are stored on this device."
            : "All changes are synced."}
        </AlertDescription>
        <AlertAction>
          <Button
            onPress={() => setOffline(!offline)}
            size="sm"
            variant="outline"
          >
            <ButtonText>{offline ? "Reconnect" : "Go offline"}</ButtonText>
          </Button>
        </AlertAction>
      </Alert>
    </Stack>
  );
}

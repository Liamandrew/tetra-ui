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
  return (
    <Stack gap="md">
      <Alert>
        <AlertIcon>
          <InfoIcon />
        </AlertIcon>
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>
          You can add components to your NitroUI app using the shadcn CLI.
        </AlertDescription>
      </Alert>

      <Alert variant="info">
        <AlertIcon>
          <InfoIcon />
        </AlertIcon>
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>
          A new release of tetra-ui is ready to install.
        </AlertDescription>
        <AlertAction>
          <Button onPress={() => undefined} size="sm" variant="outline">
            <ButtonText>Update</ButtonText>
          </Button>
        </AlertAction>
      </Alert>

      <Alert variant="success">
        <AlertIcon>
          <CircleCheckIcon />
        </AlertIcon>
        <AlertTitle>Changes saved</AlertTitle>
        <AlertDescription>
          Your profile preferences have been updated.
        </AlertDescription>
      </Alert>

      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlertIcon />
        </AlertIcon>
        <AlertTitle>Storage almost full</AlertTitle>
        <AlertDescription>
          You have used 90% of your available quota.
        </AlertDescription>
      </Alert>

      <Alert variant="destructive">
        <AlertIcon>
          <CircleAlertIcon />
        </AlertIcon>
        <AlertTitle>Connection failed</AlertTitle>
        <AlertDescription>
          Unable to reach the server. Please check your network and try again.
        </AlertDescription>
      </Alert>
    </Stack>
  );
}

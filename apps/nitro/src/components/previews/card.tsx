import { Button, ButtonText } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function CardPreview() {
  return (
    <Card className="border-border border">
      <CardHeader>
        <CardTitle>Create project</CardTitle>
        <CardDescription>
          Deploy your new NitroUI project in one click.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Text className="text-muted-foreground text-sm">
          Cards group related content, forms, and actions inside a rounded
          surface with consistent padding.
        </Text>
      </CardContent>
      <CardFooter>
        <Stack className="w-full" direction="row" gap="sm">
          <Button
            className="flex-1"
            onPress={() => undefined}
            variant="outline"
          >
            <ButtonText>Cancel</ButtonText>
          </Button>
          <Button className="flex-1" onPress={() => undefined}>
            <ButtonText>Deploy</ButtonText>
          </Button>
        </Stack>
      </CardFooter>
    </Card>
  );
}

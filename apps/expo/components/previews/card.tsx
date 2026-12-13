import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarPlusIcon, CheckIcon } from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function CardPreview() {
  const [going, setGoing] = useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Design picnic</CardTitle>
        <CardDescription>Saturday, 12:30 pm · Botanic Gardens</CardDescription>
      </CardHeader>
      <CardContent>
        <Stack className="items-center" direction="row" gap="md">
          <AvatarGroup>
            <Avatar>
              <AvatarFallback className="bg-orange-200">
                <Text className="text-sm font-medium text-orange-950">MC</Text>
              </AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback className="bg-sky-200">
                <Text className="text-sm font-medium text-sky-950">JB</Text>
              </AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback className="bg-emerald-200">
                <Text className="text-sm font-medium text-emerald-950">SO</Text>
              </AvatarFallback>
            </Avatar>
            <AvatarGroupCount>{going ? "+6" : "+5"}</AvatarGroupCount>
          </AvatarGroup>
          <Text className="text-sm">
            {going ? "You and 8 others" : "8 people going"}
          </Text>
        </Stack>
      </CardContent>
      <CardFooter>
        <Button
          accessibilityState={{ selected: going }}
          className="w-full"
          onPress={() => setGoing(!going)}
          variant={going ? "outline" : "default"}
        >
          <ButtonIcon>
            {going ? <CheckIcon /> : <CalendarPlusIcon />}
          </ButtonIcon>
          <ButtonText>
            {going ? "Going · Cancel RSVP" : "Join picnic"}
          </ButtonText>
        </Button>
      </CardFooter>
    </Card>
  );
}

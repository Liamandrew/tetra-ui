import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from "@repo/tetra-ui/components/alert";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@repo/tetra-ui/components/bottom-sheet";
import { Button, ButtonText } from "@repo/tetra-ui/components/button";
import { Heading } from "@repo/tetra-ui/components/heading";
import { InfoIcon } from "@repo/tetra-ui/components/icons";
import { Label } from "@repo/tetra-ui/components/label";
import {
  NativeDateSelect,
  NativeDateSelectContent,
  NativeDateSelectInput,
  NativeDateSelectTrigger,
} from "@repo/tetra-ui/components/native-date-select";
import {
  NativeSelect,
  NativeSelectContent,
  NativeSelectInput,
  NativeSelectItem,
  NativeSelectTrigger,
} from "@repo/tetra-ui/components/native-select";
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlItemLabel,
} from "@repo/tetra-ui/components/segmented-control";
import { Slider } from "@repo/tetra-ui/components/slider";
import { Stack } from "@repo/tetra-ui/components/stack";
import { Text } from "@repo/tetra-ui/components/text";
import { TextareaInput } from "@repo/tetra-ui/components/textarea-input";
import { toast } from "@repo/tetra-ui/components/toast";
import { Stack as RouterStack } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { DemoHint } from "@/components/demo-hint";
import { ScreenScrollView } from "@/components/screen-scroll-view";

const SEATING = [
  { label: "Indoor", value: "indoor" },
  { label: "Patio", value: "patio" },
  { label: "Bar", value: "bar" },
];

export default function BookingBlock() {
  const [date, setDate] = useState(() => {
    const next = new Date();
    next.setDate(next.getDate() + 2);
    next.setHours(19, 0, 0, 0);
    return next;
  });
  const [time, setTime] = useState(() => {
    const next = new Date();
    next.setHours(19, 0, 0, 0);
    return next;
  });
  const [partySize, setPartySize] = useState(2);
  const [seating, setSeating] = useState("indoor");
  const [notes, setNotes] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [occasion, setOccasion] = useState("None");
  const [invalidDate, setInvalidDate] = useState(false);

  const guestLabel = partySize === 1 ? "1 guest" : `${partySize} guests`;
  const dateLabel = date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    weekday: "short",
    year: "numeric",
  });
  const timeLabel = time.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  const review = () => {
    const reservation = new Date(date);
    reservation.setHours(time.getHours(), time.getMinutes(), 0, 0);
    const past = reservation.getTime() <= Date.now();
    setInvalidDate(past);
    setReviewOpen(!past);
  };

  const confirm = () => {
    setReviewOpen(false);
    toast.success("Reservation requested", {
      description: `${guestLabel} · ${dateLabel} at ${timeLabel}`,
    });
  };

  return (
    <>
      <RouterStack.Screen options={{ headerTitle: "Booking" }} />
      <ScreenScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerClassName="p-4 pb-8"
      >
        <Stack className="w-full" gap="lg">
          <Stack gap="xs">
            <Heading level="2">Harbor Room</Heading>
            <Text className="text-muted-foreground">
              Waterfront dining · 214 Pier Avenue
            </Text>
          </Stack>

          {invalidDate ? (
            <Alert variant="warning">
              <AlertIcon>
                <InfoIcon />
              </AlertIcon>
              <AlertTitle>Choose a future time</AlertTitle>
              <AlertDescription>
                This time has passed. Change the date or time to continue.
              </AlertDescription>
            </Alert>
          ) : null}

          <Stack gap="xs">
            <Label>Date</Label>
            <NativeDateSelect
              minimumDate={new Date()}
              mode="date"
              onValueChange={(value) => {
                setDate(value);
                setInvalidDate(false);
              }}
              value={date}
            >
              <NativeDateSelectTrigger asChild>
                <NativeDateSelectInput placeholder="Pick a date" />
              </NativeDateSelectTrigger>
              <NativeDateSelectContent />
            </NativeDateSelect>
          </Stack>

          <Stack gap="xs">
            <Label>Time</Label>
            <NativeDateSelect
              mode="time"
              onValueChange={(value) => {
                setTime(value);
                setInvalidDate(false);
              }}
              value={time}
            >
              <NativeDateSelectTrigger asChild>
                <NativeDateSelectInput placeholder="Pick a time" />
              </NativeDateSelectTrigger>
              <NativeDateSelectContent />
            </NativeDateSelect>
          </Stack>

          <Stack gap="sm">
            <Stack className="items-center justify-between" direction="row">
              <Label>Party size</Label>
              <Text className="text-sm font-medium">{guestLabel}</Text>
            </Stack>
            <View className="h-10 justify-center">
              <Slider
                max={12}
                min={1}
                onValueChange={setPartySize}
                step={1}
                value={partySize}
              />
            </View>
          </Stack>

          <Stack gap="sm">
            <Label>Seating</Label>
            <SegmentedControl onValueChange={setSeating} value={seating}>
              {SEATING.map((item) => (
                <SegmentedControlItem key={item.value} value={item.value}>
                  <SegmentedControlItemLabel>
                    {item.label}
                  </SegmentedControlItemLabel>
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Stack>

          <Stack gap="xs">
            <Label>Occasion</Label>
            <NativeSelect onValueChange={setOccasion} value={occasion}>
              <NativeSelectTrigger asChild>
                <NativeSelectInput placeholder="Select an occasion" />
              </NativeSelectTrigger>
              <NativeSelectContent>
                {["None", "Birthday", "Anniversary", "Business dinner"].map(
                  (label) => (
                    <NativeSelectItem key={label} label={label} value={label} />
                  )
                )}
              </NativeSelectContent>
            </NativeSelect>
          </Stack>

          <Stack gap="xs">
            <Label>Notes</Label>
            <TextareaInput
              maxLength={160}
              onChangeText={setNotes}
              placeholder="Allergies, high chair, or timing requests"
              value={notes}
            />
          </Stack>

          <Stack className="items-center" direction="row" gap="sm">
            <Button className="flex-1" onPress={review}>
              <ButtonText>Review reservation</ButtonText>
            </Button>
            <DemoHint>
              Confirming shows a success toast — nothing is sent to a server.
            </DemoHint>
          </Stack>
        </Stack>
      </ScreenScrollView>

      <BottomSheet onOpenChange={setReviewOpen} open={reviewOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Review reservation</BottomSheetTitle>
          </BottomSheetHeader>
          <BottomSheetBody className="gap-3 pb-2">
            <Text className="font-semibold">Harbor Room</Text>
            <Text>
              {dateLabel} at {timeLabel}
            </Text>
            <Text>
              {guestLabel} ·{" "}
              {SEATING.find((item) => item.value === seating)?.label}
            </Text>
            {occasion !== "None" && <Text>{occasion}</Text>}
            {notes.trim().length > 0 && <Text>{notes.trim()}</Text>}
            <Text className="text-muted-foreground text-sm">
              This demo won’t send a booking to the restaurant.
            </Text>
          </BottomSheetBody>
          <BottomSheetFooter>
            <Button onPress={confirm}>
              <ButtonText>Confirm reservation</ButtonText>
            </Button>
            <Button onPress={() => setReviewOpen(false)} variant="ghost">
              <ButtonText>Edit details</ButtonText>
            </Button>
          </BottomSheetFooter>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
}

import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
} from "../src/bases/react-native/components/accordion.tsx";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../src/bases/react-native/components/avatar.tsx";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "../src/bases/react-native/components/carousel.tsx";
import {
  Field,
  FieldControl,
} from "../src/bases/react-native/components/form.tsx";
import {
  NativeDateSelect,
  NativeDateSelectContent,
  NativeDateSelectSheetFooter,
  NativeDateSelectTrigger,
} from "../src/bases/react-native/components/native-date-select/native-date-select.tsx";
import {
  NativeSelect,
  NativeSelectContent,
  NativeSelectItem,
  NativeSelectSheetFooter,
  NativeSelectTrigger,
} from "../src/bases/react-native/components/native-select/native-select.tsx";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSlot,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
} from "../src/bases/react-native/components/otp-input.tsx";
import {
  Popover,
  PopoverTrigger,
} from "../src/bases/react-native/components/popover.tsx";
import {
  Portal,
  PortalHost,
} from "../src/bases/react-native/components/portal.tsx";
import {
  Progress,
  ProgressValue,
} from "../src/bases/react-native/components/progress.tsx";
import {
  Select,
  SelectTrigger,
} from "../src/bases/react-native/components/select.tsx";
import { Slot } from "../src/bases/react-native/components/slot.tsx";
import {
  Swipeable,
  SwipeableContent,
  SwipeableList,
  useSwipeableList,
} from "../src/bases/react-native/components/swipeable.tsx";
import { createSlots } from "../src/shared/slots.ts";
import { mockState } from "./mocks.mjs";

function render(element: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  return renderer;
}

describe("tetra-ui react-native foundations", () => {
  beforeEach(() => {
    mockState.reset();
  });

  describe("FieldControl", () => {
    it("preserves child disabled and invalid props when Field does not specify them", () => {
      const InputProbe = (props: { disabled?: boolean; invalid?: boolean }) => (
        <View {...props} testID="probe" />
      );

      const renderer = render(
        <Field>
          <FieldControl>
            <InputProbe disabled invalid />
          </FieldControl>
        </Field>
      );

      const probe = renderer.root.findByProps({ testID: "probe" });
      assert.equal(probe.props.disabled, true);
      assert.equal(probe.props.invalid, true);
    });

    it("propagates Field disabled and invalid to child and does not re-enable disabled child", () => {
      const InputProbe = (props: { disabled?: boolean; invalid?: boolean }) => (
        <View {...props} testID="probe" />
      );

      const renderer = render(
        <Field disabled={false} invalid>
          <FieldControl>
            <InputProbe disabled />
          </FieldControl>
        </Field>
      );

      const probe = renderer.root.findByProps({ testID: "probe" });
      assert.equal(probe.props.disabled, true);
      assert.equal(probe.props.invalid, true);
    });
  });

  describe("Slot.Pressable", () => {
    it("preserves functional Pressable styles when merging with static or functional styles", () => {
      const renderer = render(
        <Slot.Pressable style={{ backgroundColor: "red" }}>
          <Pressable
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
            testID="target"
          />
        </Slot.Pressable>
      );

      const target = renderer.root.findByProps({ testID: "target" });
      assert.equal(typeof target.props.style, "function");
      assert.deepEqual(target.props.style({ pressed: true }), [
        { backgroundColor: "red" },
        { opacity: 0.5 },
      ]);
      assert.deepEqual(target.props.style({ pressed: false }), [
        { backgroundColor: "red" },
        { opacity: 1 },
      ]);
    });
  });

  describe("OTPInput", () => {
    it("does not start caret animations when unfocused and only animates the active empty slot when focused", () => {
      const renderer = render(
        <OTPInput maxLength={6}>
          <OTPInputGroup>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <OTPInputSlot index={index} key={index} />
            ))}
          </OTPInputGroup>
        </OTPInput>
      );

      assert.equal(mockState.withRepeatCalls, 0);

      const input = renderer.root.findByType("TextInput" as never);
      act(() => {
        input.props.onFocus({});
      });

      assert.equal(mockState.withRepeatCalls, 1);

      act(() => {
        input.props.onBlur({});
      });

      assert.equal(mockState.cancelAnimationCalls, 1);
    });

    it("respects pattern and inputMode when transforming pasted text", () => {
      const cases = [
        {
          expected: "123456",
          inputMode: "numeric" as const,
          pasted: "Code 123456",
          pattern: REGEXP_ONLY_DIGITS,
        },
        {
          expected: "ABCDEF",
          inputMode: "text" as const,
          pasted: "ABCDEF",
          pattern: REGEXP_ONLY_CHARS,
        },
        {
          expected: "A1B2C3",
          inputMode: "text" as const,
          pasted: "A1-B2-C3",
          pattern: REGEXP_ONLY_DIGITS_AND_CHARS,
        },
        {
          expected: "1A2B3C",
          inputMode: "text" as const,
          pasted: "1A-2B-3C",
          pattern: "^[0-9A-F]+$",
        },
      ];

      const runCase = (testCase: (typeof cases)[number]) => {
        let latest = "";
        const renderer = render(
          <OTPInput
            inputMode={testCase.inputMode}
            maxLength={6}
            onValueChange={(next) => {
              latest = next;
            }}
            pattern={testCase.pattern}
          >
            <OTPInputGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <OTPInputSlot index={index} key={index} />
              ))}
            </OTPInputGroup>
          </OTPInput>
        );

        const input = renderer.root.findByType("TextInput" as never);
        act(() => {
          input.props.onChangeText(testCase.pasted);
        });

        assert.equal(latest, testCase.expected);
        act(() => {
          renderer.unmount();
        });
      };

      for (const testCase of cases) {
        runCase(testCase);
      }
    });
  });

  describe("SwipeableList", () => {
    it("keeps only a single row open at a time and only closes the previously open row", () => {
      let closeAllFn: (() => void) | undefined;

      const Controls = () => {
        const { closeAll } = useSwipeableList();
        closeAllFn = closeAll;
        return null;
      };

      const renderer = render(
        <SwipeableList>
          <Controls />
          {[0, 1, 2, 3, 4].map((index) => (
            <Swipeable key={index} testID={`row-${index}`}>
              <SwipeableContent>
                <Text>{`Row ${index}`}</Text>
              </SwipeableContent>
            </Swipeable>
          ))}
        </SwipeableList>
      );

      const rows = renderer.root.findAllByType("ReanimatedSwipeable" as never);
      assert.equal(rows.length, 5);

      // Opening row 0 when all rows are closed should trigger 0 close calls.
      act(() => {
        rows[0].props.onSwipeableOpenStartDrag("left");
        rows[0].props.onSwipeableWillOpen("left");
      });
      assert.equal(mockState.swipeableCloseCounts.size, 0);

      // Opening row 2 while row 0 is open should close ONLY row 0 once.
      act(() => {
        rows[2].props.onSwipeableOpenStartDrag("left");
        rows[2].props.onSwipeableWillOpen("left");
      });
      assert.equal(mockState.swipeableCloseCounts.get("row-0"), 1);
      assert.equal(mockState.swipeableCloseCounts.size, 1);

      // closeAll should close only the currently open row (row 2).
      act(() => {
        closeAllFn?.();
      });
      assert.equal(mockState.swipeableCloseCounts.get("row-2"), 1);
      assert.equal(mockState.swipeableCloseCounts.size, 2);
    });
  });

  describe("Avatar", () => {
    it("shows fallback again when a loaded image source is removed", () => {
      const renderer = render(
        <Avatar>
          <AvatarImage src="https://example.com/avatar.png" />
          <AvatarFallback testID="fallback">JD</AvatarFallback>
        </Avatar>
      );

      const countFallbackViews = () =>
        renderer.root.findAll(
          (node) => node.type === "View" && node.props.testID === "fallback"
        ).length;

      // Initially loading -> fallback visible
      assert.equal(countFallbackViews(), 1);

      // Load completes -> fallback hidden
      const image = renderer.root.findByType("Image" as never);
      act(() => {
        image.props.onLoad({});
      });
      assert.equal(countFallbackViews(), 0);

      // Source removed -> fallback becomes visible again
      act(() => {
        renderer.update(
          <Avatar>
            <AvatarImage src={undefined} />
            <AvatarFallback testID="fallback">JD</AvatarFallback>
          </Avatar>
        );
      });
      assert.equal(countFallbackViews(), 1);
    });
  });

  describe("Carousel", () => {
    it("reconciles index when item count shrinks and avoids re-rendering CarouselItem on index change", () => {
      let itemRenders = 0;
      const SlideBody = React.memo(({ label }: { label: string }) => {
        itemRenders += 1;
        return <Text>{label}</Text>;
      });

      const changedIndices: number[] = [];
      let setCountState!: (next: number) => void;
      let setIndexState!: (next: number) => void;

      const allSlides = ["s0", "s1", "s2", "s3", "s4"];
      const Harness = () => {
        const [slideCount, setSlideCount] = useState(5);
        const [activeIndex, setActiveIndex] = useState(4);
        setCountState = setSlideCount;
        setIndexState = setActiveIndex;

        return (
          <Carousel
            index={activeIndex}
            onIndexChange={(next) => changedIndices.push(next)}
          >
            <CarouselContent>
              {allSlides.slice(0, slideCount).map((slideId) => (
                <CarouselItem key={slideId}>
                  <SlideBody label={`Slide ${slideId}`} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        );
      };

      const renderer = render(<Harness />);
      const content = renderer.root.findByProps({
        "data-slot": "carousel-content",
      });

      act(() => {
        content.props.onLayout({ nativeEvent: { layout: { width: 300 } } });
      });

      const rendersAfterLayout = itemRenders;

      // Changing index should NOT re-render CarouselItem children
      act(() => {
        setIndexState(3);
      });
      assert.equal(itemRenders, rendersAfterLayout);

      // Shrinking from 5 slides to 2 while on slide 3 reconciles index to 1
      act(() => {
        setCountState(2);
      });
      assert.deepEqual(changedIndices, [1]);
    });

    it("clears dragging state when a gesture snap animation is cancelled", () => {
      const renderer = render(
        <Carousel autoplay>
          <CarouselContent>
            <CarouselItem>
              <Text>1</Text>
            </CarouselItem>
            <CarouselItem>
              <Text>2</Text>
            </CarouselItem>
          </CarouselContent>
        </Carousel>
      );

      const content = renderer.root.findByProps({
        "data-slot": "carousel-content",
      });
      act(() => {
        content.props.onLayout({ nativeEvent: { layout: { width: 300 } } });
      });

      const pan = mockState.lastPanGestureConfig as {
        onActivate: () => void;
        onDeactivate: (e: { canceled: boolean; velocityX: number }) => void;
      };

      act(() => {
        pan.onActivate();
        pan.onDeactivate({ canceled: false, velocityX: 0 });
      });

      assert.equal(typeof mockState.lastSpringCallback, "function");

      // Simulate interruption (finished = false) without throwing or staying stuck
      act(() => {
        (mockState.lastSpringCallback as (finished: boolean) => void)(false);
      });

      act(() => {
        renderer.unmount();
      });
    });
  });

  describe("Portal", () => {
    it("notifies only the target PortalHost when a portal updates", () => {
      let hostBRenders = 0;
      let setPortalText!: (text: string) => void;

      const TrackedHostB = React.memo(() => {
        hostBRenders += 1;
        return <PortalHost name="host-b" />;
      });

      const PortalUpdater = () => {
        const [text, setText] = useState("Hello A");
        setPortalText = setText;
        return (
          <Portal hostName="host-a" name="item-1">
            <Text testID="portal-a-text">{text}</Text>
          </Portal>
        );
      };

      const renderer = render(
        <View>
          <PortalHost name="host-a" />
          <TrackedHostB />
          <PortalUpdater />
        </View>
      );

      const initialB = hostBRenders;

      act(() => {
        setPortalText("Updated A");
      });

      assert.equal(hostBRenders, initialB);
      const renderedText = renderer.root.find(
        (node) => node.type === "Text" && node.props.testID === "portal-a-text"
      );
      assert.equal(renderedText.props.children, "Updated A");

      act(() => {
        renderer.unmount();
      });
    });
  });

  describe("Slots", () => {
    it("does not fire presence notifications when Fill children update", () => {
      const slots = createSlots<"header">();
      let presenceRenders = 0;

      const PresenceObserver = () => {
        presenceRenders += 1;
        const hasHeader = slots.useHasSlot("header");
        return <Text testID="presence">{String(hasHeader)}</Text>;
      };

      const renderer = render(
        <slots.Provider>
          <PresenceObserver />
          <slots.Fill name="header">
            <Text>v1</Text>
          </slots.Fill>
        </slots.Provider>
      );

      const rendersAfterMount = presenceRenders;
      assert.equal(
        renderer.root.findByProps({ testID: "presence" }).props.children,
        "true"
      );

      act(() => {
        renderer.update(
          <slots.Provider>
            <PresenceObserver />
            <slots.Fill name="header">
              <Text>v2</Text>
            </slots.Fill>
          </slots.Provider>
        );
      });

      // PresenceObserver should NOT have re-rendered due to Fill children changing
      // (Note: renderer.update re-renders children of Provider, so we verify via registry listener directly too)
      assert.equal(presenceRenders, rendersAfterMount + 1);

      let presenceNotifications = 0;
      const RegistryProbe = () => {
        const registry = slots.useRegistry();
        React.useEffect(
          () =>
            registry.subscribePresence("header", () => {
              presenceNotifications += 1;
            }),
          [registry]
        );
        return null;
      };

      const renderer2 = render(
        <slots.Provider>
          <RegistryProbe />
          <slots.Fill name="header">
            <Text>v1</Text>
          </slots.Fill>
        </slots.Provider>
      );

      const countBeforeUpdate = presenceNotifications;

      act(() => {
        renderer2.update(
          <slots.Provider>
            <RegistryProbe />
            <slots.Fill name="header">
              <Text>v2</Text>
            </slots.Fill>
          </slots.Provider>
        );
      });

      assert.equal(presenceNotifications, countBeforeUpdate);
    });
  });

  describe("Progress", () => {
    it("clamps out-of-range values consistently in accessibilityValue and ProgressValue", () => {
      const renderer = render(
        <Progress max={100} value={150}>
          <ProgressValue testID="pct" />
        </Progress>
      );

      const root = renderer.root.findByProps({ "data-slot": "progress" });
      assert.deepEqual(root.props.accessibilityValue, {
        max: 100,
        min: 0,
        now: 100,
      });
      const pct = renderer.root.find(
        (node) => node.type === "Text" && node.props.testID === "pct"
      );
      assert.deepEqual(pct.props.children, [100, "%"]);

      act(() => {
        renderer.update(
          <Progress max={100} value={-25}>
            <ProgressValue testID="pct" />
          </Progress>
        );
      });

      assert.deepEqual(root.props.accessibilityValue, {
        max: 100,
        min: 0,
        now: 0,
      });
      const updatedPct = renderer.root.find(
        (node) => node.type === "Text" && node.props.testID === "pct"
      );
      assert.deepEqual(updatedPct.props.children, [0, "%"]);
    });

    it("uses a single shared animation across stepped progress", () => {
      const renderer = render(<Progress max={5} value={2} variant="steps" />);
      const initialTimings = mockState.withTimingCalls;

      act(() => {
        renderer.update(<Progress max={5} value={4} variant="steps" />);
      });

      // Only 1 withTiming call for the entire 5-step progress bar
      assert.equal(mockState.withTimingCalls - initialTimings, 1);
    });
  });

  describe("NativeSelect and NativeDateSelect cancellation", () => {
    it("discards draft selection on cancel when NativeSelect has no committed value", () => {
      const renderer = render(
        <NativeSelect>
          <NativeSelectTrigger testID="trigger">
            <Text>Open</Text>
          </NativeSelectTrigger>
          <NativeSelectContent>
            <NativeSelectItem label="Apple" value="apple" />
            <NativeSelectItem label="Banana" value="banana" />
            <NativeSelectSheetFooter>
              <Text>Confirm</Text>
            </NativeSelectSheetFooter>
          </NativeSelectContent>
        </NativeSelect>
      );

      const getTrigger = () =>
        renderer.root.find(
          (node) => node.type === "Pressable" && node.props.testID === "trigger"
        );

      act(() => {
        getTrigger().props.onPress({});
      });

      const picker = renderer.root.findByType("SwiftUIPicker" as never);
      assert.equal(picker.props.selection, "apple");

      // User scrolls to "banana" then cancels
      act(() => {
        picker.props.onSelectionChange("banana");
      });
      assert.equal(
        renderer.root.findByType("SwiftUIPicker" as never).props.selection,
        "banana"
      );

      const sheet = renderer.root.findByType("SwiftUIBottomSheet" as never);
      act(() => {
        sheet.props.onIsPresentedChange(false);
      });

      // Reopen: discarded "banana" must NOT be retained; should re-seed to "apple"
      act(() => {
        getTrigger().props.onPress({});
      });
      assert.equal(
        renderer.root.findByType("SwiftUIPicker" as never).props.selection,
        "apple"
      );
    });

    it("discards draft date on cancel when NativeDateSelect has no committed value", () => {
      const renderer = render(
        <NativeDateSelect>
          <NativeDateSelectTrigger testID="date-trigger">
            <Text>Open Date</Text>
          </NativeDateSelectTrigger>
          <NativeDateSelectContent>
            <NativeDateSelectSheetFooter>
              <Text>Confirm</Text>
            </NativeDateSelectSheetFooter>
          </NativeDateSelectContent>
        </NativeDateSelect>
      );

      const getTrigger = () =>
        renderer.root.find(
          (node) =>
            node.type === "Pressable" && node.props.testID === "date-trigger"
        );

      act(() => {
        getTrigger().props.onPress({});
      });

      const discardedDate = new Date("2030-01-15T00:00:00.000Z");
      const picker = renderer.root.findByType("SwiftUIDatePicker" as never);
      act(() => {
        picker.props.onDateChange(discardedDate);
      });
      assert.equal(
        renderer.root
          .findByType("SwiftUIDatePicker" as never)
          .props.selection.getTime(),
        discardedDate.getTime()
      );

      const sheet = renderer.root.findByType("SwiftUIBottomSheet" as never);
      act(() => {
        sheet.props.onIsPresentedChange(false);
      });

      // Reopen: discarded 2030 date must NOT be retained
      act(() => {
        getTrigger().props.onPress({});
      });
      assert.notEqual(
        renderer.root
          .findByType("SwiftUIDatePicker" as never)
          .props.selection.getTime(),
        discardedDate.getTime()
      );
    });
  });

  describe("Stable merged refs", () => {
    it("does not detach/re-attach callback ref across re-renders in SelectTrigger, PopoverTrigger, and AccordionTrigger", () => {
      let selectCalls = 0;
      let popoverCalls = 0;
      let accordionCalls = 0;

      const selectRef = () => {
        selectCalls += 1;
      };
      const popoverRef = () => {
        popoverCalls += 1;
      };
      const accordionRef = () => {
        accordionCalls += 1;
      };

      const selectRenderer = render(
        <Select options={[{ label: "One", value: "1" }]}>
          <SelectTrigger ref={selectRef}>
            <Text>Select</Text>
          </SelectTrigger>
        </Select>
      );
      const popoverRenderer = render(
        <Popover>
          <PopoverTrigger ref={popoverRef}>
            <Text>Popover</Text>
          </PopoverTrigger>
        </Popover>
      );
      const accordionRenderer = render(
        <Accordion type="single">
          <AccordionItem value="a">
            <AccordionTrigger ref={accordionRef}>
              <Text>Accordion</Text>
            </AccordionTrigger>
          </AccordionItem>
        </Accordion>
      );

      assert.equal(selectCalls, 1);
      assert.equal(popoverCalls, 1);
      assert.equal(accordionCalls, 1);

      act(() => {
        selectRenderer.update(
          <Select options={[{ label: "One", value: "1" }]}>
            <SelectTrigger ref={selectRef}>
              <Text>Select Updated</Text>
            </SelectTrigger>
          </Select>
        );
        popoverRenderer.update(
          <Popover>
            <PopoverTrigger ref={popoverRef}>
              <Text>Popover Updated</Text>
            </PopoverTrigger>
          </Popover>
        );
        accordionRenderer.update(
          <Accordion type="single">
            <AccordionItem value="a">
              <AccordionTrigger ref={accordionRef}>
                <Text>Accordion Updated</Text>
              </AccordionTrigger>
            </AccordionItem>
          </Accordion>
        );
      });

      assert.equal(selectCalls, 1);
      assert.equal(popoverCalls, 1);
      assert.equal(accordionCalls, 1);
    });
  });
});

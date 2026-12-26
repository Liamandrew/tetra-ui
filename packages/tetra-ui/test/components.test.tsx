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
  BarChart,
  ChartBars,
  ChartContent,
  ChartDots,
  ChartGrid,
  ChartLine,
  ChartPlot,
  ChartXAxis,
  ChartYAxis,
  LineChart,
} from "../src/bases/react-native/components/chart.tsx";
import {
  Field,
  FieldControl,
} from "../src/bases/react-native/components/form.tsx";
import {
  MediaScrubber,
  MediaScrubberBuffer,
  MediaScrubberMarker,
  MediaScrubberRange,
  MediaScrubberThumb,
  MediaScrubberTooltip,
  MediaScrubberTrack,
} from "../src/bases/react-native/components/media-scrubber.tsx";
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
  Rating,
  RatingItem,
  RatingItemIcon,
} from "../src/bases/react-native/components/rating.tsx";
import {
  Select,
  SelectTrigger,
} from "../src/bases/react-native/components/select.tsx";
import { Slot } from "../src/bases/react-native/components/slot.tsx";
import {
  Stat,
  StatLabel,
  StatUnit,
  StatValue,
} from "../src/bases/react-native/components/stat.tsx";
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperIndicatorIcon,
  StepperItem,
  StepperRail,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "../src/bases/react-native/components/stepper.tsx";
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

  it("groups a stat for screen readers and keeps its unit on the value's line", () => {
    const renderer = render(
      <Stat>
        <StatLabel numberOfLines={2}>Total distance</StatLabel>
        <StatValue>
          8 <StatUnit className="text-primary">km</StatUnit>
        </StatValue>
      </Stat>
    );
    const stat = renderer.root.findByProps({ "data-slot": "stat" });
    assert.equal(stat.props.accessible, true);
    const [label, value] = stat.findAllByType("Text" as never);
    assert.equal(label.props.numberOfLines, 2);
    assert.equal(value.props.numberOfLines, 1);
    const [, unit] = value.findAllByType("Text" as never);
    assert.equal(unit.props["data-slot"], "stat-unit");
    assert.ok(unit.props.className.includes("text-primary"));
  });

  describe("Stepper", () => {
    const slot = (renderer: ReactTestRenderer, name: string) =>
      renderer.root.findAll(
        (node) =>
          typeof node.type === "string" && node.props["data-slot"] === name
      );
    const labels = (renderer: ReactTestRenderer) =>
      slot(renderer, "stepper-indicator").map(
        (node) => node.props.accessibilityLabel
      );
    const steps = ["Cart", "Payment", "Review"].map((title) => (
      <StepperItem key={title}>
        <StepperTrigger>
          <StepperRail>
            <StepperIndicator />
            <StepperSeparator />
          </StepperRail>
          <StepperContent>
            <StepperTitle>{title}</StepperTitle>
          </StepperContent>
        </StepperTrigger>
      </StepperItem>
    ));

    it("numbers its steps, checks finished ones, and ends without a line", () => {
      const renderer = render(<Stepper value={2}>{steps}</Stepper>);
      assert.deepEqual(labels(renderer), [
        "Step 1, done",
        "Step 2, current",
        "Step 3, not started",
      ]);
      assert.equal(renderer.root.findAllByType("Check" as never).length, 1);
      assert.equal(slot(renderer, "stepper-separator").length, 2);

      act(() => renderer.update(<Stepper value={4}>{steps}</Stepper>));
      assert.equal(renderer.root.findAllByType("Check" as never).length, 3);
    });

    it("moves on press unless the value is controlled", () => {
      const changes: number[] = [];
      const pressLast = (renderer: ReactTestRenderer) =>
        act(() => slot(renderer, "stepper-trigger")[2].props.onPress({}));

      const uncontrolled = render(
        <Stepper onValueChange={(value) => changes.push(value)}>
          {steps}
        </Stepper>
      );
      pressLast(uncontrolled);
      assert.equal(labels(uncontrolled)[2], "Step 3, current");
      assert.equal(
        slot(uncontrolled, "stepper-trigger")[2].props.accessibilityState
          .selected,
        true
      );

      const controlled = render(
        <Stepper onValueChange={(value) => changes.push(value)} value={1}>
          {steps}
        </Stepper>
      );
      pressLast(controlled);
      assert.equal(labels(controlled)[2], "Step 3, not started");
      assert.deepEqual(changes, [3, 3]);
    });

    it("disables one step or all of them", () => {
      const disabled = (renderer: ReactTestRenderer) =>
        slot(renderer, "stepper-trigger").map((node) => node.props.disabled);
      assert.deepEqual(
        disabled(
          render(
            <Stepper>
              <StepperItem>
                <StepperTrigger />
              </StepperItem>
              <StepperItem disabled>
                <StepperTrigger />
              </StepperItem>
            </Stepper>
          )
        ),
        [false, true]
      );
      assert.deepEqual(disabled(render(<Stepper disabled>{steps}</Stepper>)), [
        true,
        true,
        true,
      ]);
    });

    it("keeps disabled steps locked through trigger and slot overrides", () => {
      const unexpected = () => assert.fail("disabled step pressed");
      for (const rootDisabled of [true, false]) {
        const renderer = render(
          <Stepper disabled={rootDisabled} onValueChange={unexpected}>
            <StepperItem disabled={!rootDisabled}>
              <StepperTrigger disabled={false} onPress={unexpected} />
              <StepperTrigger asChild onPress={unexpected}>
                <Pressable
                  accessibilityState={{ disabled: false }}
                  disabled={false}
                  onPress={unexpected}
                />
              </StepperTrigger>
            </StepperItem>
          </Stepper>
        );
        const triggers = slot(renderer, "stepper-trigger");
        assert.equal(triggers.length, 2);
        for (const trigger of triggers) {
          assert.equal(trigger.props.disabled, true);
          assert.equal(trigger.props.accessibilityState.disabled, true);
          trigger.props.onPress?.({});
        }
      }
    });

    it("accepts icons, plain dots, a status override, and a custom trigger", () => {
      const presses: string[] = [];
      const renderer = render(
        <Stepper onValueChange={(value) => presses.push(`step ${value}`)}>
          <StepperItem status="done">
            <StepperIndicator>
              <StepperIndicatorIcon className="size-5">
                <View testID="icon" />
              </StepperIndicatorIcon>
            </StepperIndicator>
          </StepperItem>
          <StepperItem>
            <StepperIndicator>{null}</StepperIndicator>
            <StepperTrigger asChild>
              <Pressable
                onPress={() => presses.push("child")}
                testID="custom"
              />
            </StepperTrigger>
          </StepperItem>
        </Stepper>
      );
      assert.deepEqual(labels(renderer), [
        "Step 1, done",
        "Step 2, not started",
      ]);
      assert.equal(renderer.root.findAllByType("Check" as never).length, 0);
      assert.equal(renderer.root.findAllByType("Text" as never).length, 0);
      const icon = renderer.root.find(
        (node) => node.type === "View" && node.props.testID === "icon"
      );
      assert.ok(icon.props.className.includes("size-5"));
      assert.ok(icon.props.className.includes("text-primary-foreground"));

      const custom = renderer.root.find(
        (node) => node.type === "Pressable" && node.props.testID === "custom"
      );
      act(() => custom.props.onPress({}));
      assert.deepEqual([...presses].sort(), ["child", "step 2"]);
    });
  });

  describe("Chart", () => {
    const data = [
      { label: "Mon", value: 0 },
      { label: "Tue", value: 50 },
      { label: "Wed", value: 200 },
    ];
    const layout = (renderer: ReactTestRenderer, width: number) =>
      act(() =>
        renderer.root
          .find(
            (node) =>
              typeof node.type === "string" &&
              node.props["data-slot"] === "chart-plot"
          )
          .props.onLayout({ nativeEvent: { layout: { width } } })
      );
    const slot = (renderer: ReactTestRenderer, name: string) =>
      renderer.root.findAll(
        (node) => node.type === "View" && node.props["data-slot"] === name
      );
    const position = (node: { props: { style: unknown } }) =>
      Object.assign({}, ...[node.props.style].flat(3));

    it("selects the point nearest a tap and clamps values to the scale", () => {
      const selected: number[] = [];
      const renderer = render(
        <LineChart
          data={data}
          height={116}
          max={100}
          onSelect={(index) => selected.push(index)}
          selectedIndex={2}
        >
          <ChartPlot accessibilityLabel="Score">
            <ChartLine />
            <ChartDots />
          </ChartPlot>
        </LineChart>
      );
      layout(renderer, 216);
      const plot = renderer.root.findByType("Pressable" as never);
      act(() => plot.props.onPress({ nativeEvent: { locationX: 120 } }));
      act(() => plot.props.onPress({ nativeEvent: { locationX: -40 } }));
      act(() =>
        plot.props.onAccessibilityAction({
          nativeEvent: { actionName: "increment" },
        })
      );
      assert.deepEqual(selected, [1, 0, 2]);
      assert.equal(
        renderer.root.findByType("Polyline" as never).props.points,
        "8,108 108,58 208,8"
      );
      assert.equal(slot(renderer, "chart-dot").length, 3);
    });

    it("selects the bar under a tap and scales to the largest value", () => {
      const selected: number[] = [];
      const renderer = render(
        <BarChart
          data={data}
          height={100}
          onSelect={(index) => selected.push(index)}
        >
          <ChartPlot accessibilityLabel="Score">
            <ChartBars />
          </ChartPlot>
        </BarChart>
      );
      layout(renderer, 300);
      const plot = renderer.root.findByType("Pressable" as never);
      for (const locationX of [99, 101, 300]) {
        act(() => plot.props.onPress({ nativeEvent: { locationX } }));
      }
      assert.deepEqual(selected, [0, 1, 2]);
      const bars = slot(renderer, "chart-bar");
      assert.deepEqual(
        bars.map((bar) => position(bar).height),
        [0, 25, 100]
      );
      assert.ok(bars[0].props.className.includes("bg-muted-foreground"));
      assert.ok(bars[2].props.className.includes("bg-primary"));
    });

    it("exposes static data without intercepting a parent press", () => {
      const renderer = render(
        <LineChart data={data}>
          <ChartPlot accessibilityLabel="Score" />
        </LineChart>
      );
      assert.equal(renderer.root.findAllByType("Pressable" as never).length, 0);
      const plot = renderer.root.findByProps({ accessibilityRole: "image" });
      assert.equal(plot.props.accessible, true);
      assert.equal(
        plot.props.accessibilityValue.text,
        "Mon, 0; Tue, 50; Wed, 200"
      );
    });

    it("keeps every point accessible when a static bar is highlighted", () => {
      const renderer = render(
        <BarChart data={data} selectedIndex={1}>
          <ChartPlot accessibilityLabel="Score">
            <ChartBars />
          </ChartPlot>
        </BarChart>
      );
      const plot = renderer.root.findByProps({ accessibilityRole: "image" });
      assert.equal(
        plot.props.accessibilityValue.text,
        "Mon, 0; Tue, 50; Wed, 200"
      );
    });

    it("advances screen reader actions without a controlled index", () => {
      const selected: number[] = [];
      const renderer = render(
        <LineChart data={data} onSelect={(index) => selected.push(index)}>
          <ChartPlot accessibilityLabel="Score" />
        </LineChart>
      );
      const plot = renderer.root.findByType("Pressable" as never);
      const increment = () =>
        plot.props.onAccessibilityAction({
          nativeEvent: { actionName: "increment" },
        });
      act(increment);
      act(increment);
      assert.deepEqual(selected, [0, 1]);
      assert.equal(plot.props.accessibilityValue.text, "Tue, 50");
    });

    it("marks custom ticks on the grid and formats the axes", () => {
      const renderer = render(
        <LineChart data={data} height={116} max={200} ticks={[200, 0]}>
          <ChartYAxis format={(value) => `${value}%`} />
          <ChartContent>
            <ChartPlot accessibilityLabel="Score">
              <ChartGrid />
            </ChartPlot>
            <ChartXAxis format={({ label }) => label.toUpperCase()} />
          </ChartContent>
        </LineChart>
      );
      layout(renderer, 216);
      assert.deepEqual(
        slot(renderer, "chart-grid").map((line) => position(line).top),
        [8, 108]
      );
      assert.deepEqual(
        renderer.root
          .findAllByType("Text" as never)
          .map((text) => text.children.join("")),
        ["200%", "0%", "MON", "WED"]
      );
    });

    it("handles repeated labels and all-zero data", () => {
      const renderer = render(
        <BarChart
          data={[
            { label: "T", value: 0 },
            { label: "T", value: 0 },
          ]}
        >
          <ChartPlot accessibilityLabel="Runs">
            <ChartBars />
          </ChartPlot>
          <ChartXAxis />
        </BarChart>
      );
      layout(renderer, 100);
      assert.deepEqual(
        slot(renderer, "chart-bar").map((bar) => position(bar).height),
        [0, 0]
      );
    });

    it("renders nothing without usable data", () => {
      for (const unusable of [[], [{ label: "Mon", value: Number.NaN }]]) {
        const renderer = render(
          <LineChart data={unusable}>
            <ChartPlot accessibilityLabel="Score" />
          </LineChart>
        );
        assert.equal(renderer.toJSON(), null);
      }
    });
  });

  describe("MediaScrubber", () => {
    const findRoot = (renderer: ReactTestRenderer) =>
      renderer.root.findByProps({ "data-slot": "media-scrubber" });
    const layout = (renderer: ReactTestRenderer, width: number) =>
      act(() =>
        findRoot(renderer).props.onLayout({
          nativeEvent: { layout: { width } },
        })
      );
    const gestures = (renderer: ReactTestRenderer) =>
      renderer.root.findByType("GestureDetector" as never).props.gesture;

    it("waits for a valid duration before allowing seeks", () => {
      for (const max of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
        const renderer = render(
          <MediaScrubber
            accessibilityLabel="Position"
            max={max}
            onScrub={() => assert.fail("invalid seek")}
            value={0}
          >
            <MediaScrubberTrack>
              <MediaScrubberRange />
            </MediaScrubberTrack>
            <MediaScrubberMarker value={10} />
          </MediaScrubber>
        );
        const root = findRoot(renderer);
        const [pan, tap] = gestures(renderer);
        assert.equal(pan.enabled, false);
        assert.equal(tap.enabled, false);
        assert.equal(root.props.accessibilityState.disabled, true);
        assert.equal(root.props.accessibilityValue, undefined);
        root.props.onAccessibilityAction({
          nativeEvent: { actionName: "increment" },
        });
      }
    });

    it("ignores every input while disabled", () => {
      const renderer = render(
        <MediaScrubber
          accessibilityLabel="Position"
          disabled
          max={100}
          onScrub={() => assert.fail("disabled seek")}
          value={0}
        />
      );
      const [pan, tap] = gestures(renderer);
      assert.deepEqual([pan.enabled, tap.enabled], [false, false]);
      findRoot(renderer).props.onAccessibilityAction({
        nativeEvent: { actionName: "increment" },
      });
    });

    it("forwards View events and steps from the visible clamped position", () => {
      const calls: (string | number)[] = [];
      const renderer = render(
        <MediaScrubber
          accessibilityLabel="Position"
          max={100}
          onAccessibilityAction={(event) =>
            calls.push(event.nativeEvent.actionName)
          }
          onLayout={(event) => calls.push(event.nativeEvent.layout.width)}
          onScrub={(position) => calls.push(position)}
          value={150}
        />
      );
      layout(renderer, 200);
      act(() =>
        findRoot(renderer).props.onAccessibilityAction({
          nativeEvent: { actionName: "decrement" },
        })
      );
      assert.deepEqual(calls, [200, "decrement", 95]);
    });

    it("starts, moves, and ends every drag, tap, and screen reader step", () => {
      const calls: (number | string)[] = [];
      const renderer = render(
        <MediaScrubber
          accessibilityLabel="Position"
          max={200}
          onScrub={(value) => calls.push(value)}
          onScrubEnd={(value) => calls.push(`end ${value}`)}
          onScrubStart={() => calls.push("start")}
          value={195}
        />
      );
      layout(renderer, 100);
      act(() => gestures(renderer)[0].onActivate({ x: 45 }));
      act(() => gestures(renderer)[0].onUpdate({ x: 50 }));
      act(() => gestures(renderer)[0].onUpdate({ x: 140 }));
      act(() => gestures(renderer)[0].onDeactivate({ x: 140 }));
      assert.deepEqual(calls.splice(0), ["start", 100, 200, "end 200"]);
      act(() => gestures(renderer)[1].onActivate({ x: 10 }));
      assert.deepEqual(calls.splice(0), ["start", 20, "end 20"]);
      act(() =>
        findRoot(renderer).props.onAccessibilityAction({
          nativeEvent: { actionName: "decrement" },
        })
      );
      assert.deepEqual(calls, ["start", 185, "end 185"]);
      // onFinalize also runs for gestures that never activated.
      assert.equal(gestures(renderer)[0].onFinalize, undefined);
    });

    it("clears a cancelled drag without committing a seek", () => {
      const calls: string[] = [];
      const renderer = render(
        <MediaScrubber
          accessibilityLabel="Position"
          max={100}
          onScrubCancel={() => calls.push("cancel")}
          onScrubEnd={() => calls.push("end")}
          onScrubStart={() => calls.push("start")}
          value={20}
        >
          <MediaScrubberThumb />
          <MediaScrubberTooltip>Preview</MediaScrubberTooltip>
        </MediaScrubber>
      );
      layout(renderer, 100);
      act(() => gestures(renderer)[0].onActivate({ x: 80 }));
      act(() => gestures(renderer)[0].onDeactivate({ canceled: true, x: 80 }));
      assert.deepEqual(calls, ["start", "cancel"]);
      assert.equal(renderer.root.findAllByType("Text" as never).length, 0);
      assert.equal(
        renderer.root.findByProps({ "data-slot": "media-scrubber-thumb" }).props
          .style[0].left,
        "20%"
      );
    });

    it("follows the finger and shows its tooltip only while scrubbing", () => {
      const renderer = render(
        <MediaScrubber accessibilityLabel="Position" max={200} value={20}>
          <MediaScrubberTrack>
            <MediaScrubberBuffer value={120} />
            <MediaScrubberRange />
          </MediaScrubberTrack>
          <MediaScrubberThumb />
          <MediaScrubberTooltip>{(value) => `${value}s`}</MediaScrubberTooltip>
        </MediaScrubber>
      );
      const width = (name: string) =>
        renderer.root.findByProps({ "data-slot": `media-scrubber-${name}` })
          .props.style[0].width;
      const tooltip = () => renderer.root.findAllByType("Text" as never);
      layout(renderer, 100);
      assert.equal(width("buffer"), "60%");
      assert.equal(width("range"), "10%");
      assert.equal(tooltip().length, 0);

      act(() => gestures(renderer)[0].onActivate({ x: 50 }));
      assert.equal(width("range"), "50%");
      assert.equal(tooltip()[0].children.join(""), "100s");

      act(() => gestures(renderer)[0].onDeactivate({ x: 50 }));
      assert.equal(width("range"), "10%");
      assert.equal(tooltip().length, 0);
    });

    it("lets onNext and onPrevious replace the screen reader steps", () => {
      const calls: string[] = [];
      const renderer = render(
        <MediaScrubber
          accessibilityLabel="Position"
          max={200}
          onNext={() => calls.push("next")}
          onPrevious={() => calls.push("previous")}
          onScrub={() => assert.fail("replaced step")}
          value={100}
        />
      );
      for (const actionName of ["increment", "decrement"]) {
        act(() =>
          findRoot(renderer).props.onAccessibilityAction({
            nativeEvent: { actionName },
          })
        );
      }
      assert.deepEqual(calls, ["next", "previous"]);
    });
  });

  describe("Rating", () => {
    const findRoot = (renderer: ReactTestRenderer) =>
      renderer.root.findByProps({ "data-slot": "rating" });
    const press = (renderer: ReactTestRenderer, value: number) =>
      act(() =>
        renderer.root
          .findAllByType("Pressable" as never)
          [value - 1].props.onPress()
      );
    const step = (renderer: ReactTestRenderer, actionName: string) =>
      act(() =>
        findRoot(renderer).props.onAccessibilityAction({
          nativeEvent: { actionName },
        })
      );
    const fills = (renderer: ReactTestRenderer) =>
      renderer.root
        .findAllByType("View" as never)
        .filter((view) => view.props["data-slot"] === "rating-item-fill")
        .map((view) => Math.round(Number.parseFloat(view.props.style.width)));
    const text = (renderer: ReactTestRenderer) =>
      findRoot(renderer).props.accessibilityValue.text;

    it("fills part of an icon for a fraction and clamps invalid values", () => {
      assert.deepEqual(
        fills(render(<Rating readOnly value={2.5} />)),
        [100, 100, 50]
      );
      assert.equal(fills(render(<Rating max={3} value={9} />)).length, 3);
      for (const value of [-1, Number.NaN]) {
        const renderer = render(<Rating value={value} />);
        assert.deepEqual(fills(renderer), []);
        assert.equal(text(renderer), "0 of 5");
      }
    });

    it("selects pressed items and only clears when clearable", () => {
      const calls: number[] = [];
      const track = (value: number) => calls.push(value);
      const renderer = render(<Rating onValueChange={track} />);
      press(renderer, 4);
      press(renderer, 4);
      assert.deepEqual(calls.splice(0), [4]);
      assert.equal(text(renderer), "4 of 5");

      const clearable = render(
        <Rating clearable defaultValue={4} onValueChange={track} />
      );
      press(clearable, 4);
      assert.deepEqual(calls, [0]);
    });

    it("keeps a controlled value until it changes", () => {
      const calls: number[] = [];
      const renderer = render(
        <Rating onValueChange={(value) => calls.push(value)} value={2} />
      );
      press(renderer, 5);
      assert.deepEqual(calls, [5]);
      assert.equal(text(renderer), "2 of 5");
    });

    it("steps to whole ratings within bounds for screen readers", () => {
      const calls: number[] = [];
      const track = (value: number) => calls.push(value);
      const renderer = render(
        <Rating defaultValue={3.5} onValueChange={track} />
      );
      for (const action of ["increment", "increment", "increment"]) {
        step(renderer, action);
      }
      assert.deepEqual(calls.splice(0), [4, 5]);

      step(render(<Rating onValueChange={track} value={2.5} />), "decrement");
      step(render(<Rating onValueChange={track} value={1} />), "decrement");
      step(render(<Rating onValueChange={track} value={0} />), "decrement");
      assert.deepEqual(calls.splice(0), [2]);
      step(
        render(<Rating clearable onValueChange={track} value={1} />),
        "decrement"
      );
      assert.deepEqual(calls, [0]);
    });

    it("ignores input while disabled or read-only", () => {
      for (const props of [{ disabled: true }, { readOnly: true }]) {
        const renderer = render(
          <Rating
            {...props}
            onValueChange={() => assert.fail("locked rating")}
            value={3}
          />
        );
        step(renderer, "increment");
        assert.equal(findRoot(renderer).props.accessibilityActions, undefined);
        for (const item of renderer.root.findAllByType("Pressable" as never)) {
          assert.equal(item.props.disabled, true);
        }
      }
    });

    it("draws a custom icon and takes its state from Field", () => {
      const renderer = render(
        <Field disabled invalid>
          <FieldControl>
            <Rating value={1}>
              <RatingItem value={1}>
                <RatingItemIcon className="text-destructive">
                  <View testID="heart" />
                </RatingItemIcon>
              </RatingItem>
            </Rating>
          </FieldControl>
        </Field>
      );
      const hearts = renderer.root
        .findAllByType("View" as never)
        .filter((view) => view.props.testID === "heart");
      assert.deepEqual(
        hearts.map((heart) => heart.props.fill),
        [undefined, "currentColor"]
      );
      assert.ok(hearts[0].props.className.includes("text-destructive"));
      assert.equal(findRoot(renderer).props.accessibilityState.disabled, true);
    });
  });

  describe("Progress", () => {
    it("keeps invalid numbers out of native progress and SVG props", () => {
      const renderer = render(
        <Progress
          size={20}
          strokeWidth={20}
          value={Number.NaN}
          variant="ring"
        />
      );
      const root = renderer.root.findByProps({ "data-slot": "progress" });
      assert.equal(root.props.accessibilityValue.now, 0);
      const indicator = renderer.root.findByProps({
        "data-slot": "progress-indicator",
      });
      assert.ok(indicator.props.r > 0);
      assert.ok(
        Number.isFinite(indicator.props.animatedProps.strokeDashoffset)
      );
    });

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

    it("fills the ring in proportion to value and hides the cap at zero", () => {
      const renderer = render(
        <Progress max={20} size={110} strokeWidth={10} value={5} variant="ring">
          <Text testID="middle">5</Text>
        </Progress>
      );
      const ring = () =>
        renderer.root.findByProps({ "data-slot": "progress-indicator" }).props;
      const circumference = 2 * Math.PI * 50;

      assert.equal(ring().r, 50);
      assert.equal(ring().animatedProps.strokeOpacity, 1);
      assert.ok(
        Math.abs(ring().animatedProps.strokeDashoffset - circumference * 0.75) <
          1e-6
      );
      assert.ok(renderer.root.findAllByProps({ testID: "middle" }).length > 0);

      const empty = render(<Progress value={0} variant="ring" />);
      assert.equal(
        empty.root.findByProps({ "data-slot": "progress-indicator" }).props
          .animatedProps.strokeOpacity,
        0
      );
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

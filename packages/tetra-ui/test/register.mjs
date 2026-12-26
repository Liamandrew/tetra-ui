import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

globalThis.__DEV__ = true;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const testDir = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(testDir, "..");
const rnRoot = path.join(pkgRoot, "src", "bases", "react-native");

const VIRTUAL_MOCKS = new Map([
  [
    "react-native",
    `
import React from "react";
import { createHostComponent } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};

export const View = createHostComponent("View");
export const Text = createHostComponent("Text");
export const Pressable = createHostComponent("Pressable");
export const TextInput = createHostComponent("TextInput");
export const Image = createHostComponent("Image");
export const ScrollView = createHostComponent("ScrollView");
export const Modal = createHostComponent("Modal");
export const SafeAreaView = createHostComponent("SafeAreaView");
export const ActivityIndicator = createHostComponent("ActivityIndicator");
export const FlatList = createHostComponent("FlatList");
export const TouchableOpacity = createHostComponent("TouchableOpacity");

export const Platform = {
  OS: "ios",
  select: (obj) => obj.ios ?? obj.default,
};

export const Keyboard = {
  addListener: () => ({ remove: () => {} }),
  dismiss: () => {},
};

export const BackHandler = {
  addEventListener: () => ({ remove: () => {} }),
};

export const AppState = {
  currentState: "active",
  addEventListener: () => ({ remove: () => {} }),
};

export const AccessibilityInfo = {
  isReduceMotionEnabled: async () => false,
  addEventListener: () => ({ remove: () => {} }),
  announceForAccessibility: () => {},
};

export const StyleSheet = {
  create: (styles) => styles,
  hairlineWidth: 1,
  absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  absoluteFillObject: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
};

export const useWindowDimensions = () => ({ width: 390, height: 844, scale: 3, fontScale: 1 });
export const useColorScheme = () => "light";
export const Dimensions = {
  get: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
  addEventListener: () => ({ remove: () => {} }),
};
`,
  ],
  [
    "react-native-reanimated",
    `
import React, { useRef } from "react";
import { createHostComponent, mockState } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};

const AnimatedView = createHostComponent("AnimatedView");
const AnimatedText = createHostComponent("AnimatedText");
const AnimatedScrollView = createHostComponent("AnimatedScrollView");

const createAnimation = () => {
  const builder = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === "then") return undefined;
        return () => builder;
      },
    }
  );
  return builder;
};

export const FadeIn = createAnimation();
export const FadeOut = createAnimation();
export const FadeInDown = createAnimation();
export const FadeOutUp = createAnimation();
export const FadeInUp = createAnimation();
export const FadeOutDown = createAnimation();
export const FlipInXDown = createAnimation();
export const FlipOutXDown = createAnimation();
export const LinearTransition = createAnimation();

export const Easing = {
  out: (fn) => fn,
  in: (fn) => fn,
  inOut: (fn) => fn,
  cubic: (t) => t,
  ease: (t) => t,
  linear: (t) => t,
};

export const Extrapolation = {
  CLAMP: "clamp",
  EXTEND: "extend",
  IDENTITY: "identity",
};

export const interpolateColor = (_value, _input, output) => output[0] ?? "#000000";

export const interpolate = (value, input, output) => {
  if (input.length < 2 || output.length < 2) return output[0] ?? 0;
  const ratio = (value - input[0]) / (input[1] - input[0] || 1);
  const clamped = Math.max(0, Math.min(1, ratio));
  return output[0] + (output[1] - output[0]) * clamped;
};

export const useSharedValue = (initial) => {
  const ref = useRef(null);
  if (!ref.current) {
    ref.current = { value: initial };
  }
  return ref.current;
};

export const useAnimatedStyle = (factory) => factory();
export const useAnimatedProps = (factory) => factory();
export const useAnimatedReaction = () => {};
export const useDerivedValue = (factory) => ({ value: factory() });

export const withTiming = (toValue, _config, callback) => {
  mockState.withTimingCalls += 1;
  mockState.lastTimingCallback = callback ?? null;
  if (typeof callback === "function") {
    callback(true);
  }
  return toValue;
};

export const withSpring = (toValue, _config, callback) => {
  mockState.withSpringCalls += 1;
  mockState.lastSpringCallback = callback ?? null;
  return toValue;
};

export const withRepeat = (animation) => {
  mockState.withRepeatCalls += 1;
  return animation;
};

export const cancelAnimation = () => {
  mockState.cancelAnimationCalls += 1;
};

const Animated = {
  View: AnimatedView,
  Text: AnimatedText,
  ScrollView: AnimatedScrollView,
  createAnimatedComponent: (Comp) => Comp,
};

export default Animated;
`,
  ],
  [
    "react-native-gesture-handler",
    `
import React, { useImperativeHandle } from "react";
import { createHostComponent, mockState } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};

export const GestureDetector = ({ children, gesture }) =>
  React.createElement("GestureDetector", { gesture }, children);

export const Pressable = createHostComponent("GestureHandlerPressable");

export const useTapGesture = (config) => config;

export const useExclusiveGestures = (...gestures) => gestures;

export const usePanGesture = (config) => {
  mockState.lastPanGestureConfig = config;
  return config;
};

export const SwipeDirection = {
  LEFT: "left",
  RIGHT: "right",
};

export const GestureHandlerRootView = createHostComponent("GestureHandlerRootView");
`,
  ],
  [
    "react-native-gesture-handler/ReanimatedSwipeable",
    `
import React, { useImperativeHandle } from "react";
import { mockState } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};

export const SwipeDirection = {
  LEFT: "left",
  RIGHT: "right",
};

const ReanimatedSwipeable = React.forwardRef(function ReanimatedSwipeable(props, ref) {
  const rowId = props.testID ?? "row";
  useImperativeHandle(ref, () => ({
    close: () => {
      const prev = mockState.swipeableCloseCounts.get(rowId) ?? 0;
      mockState.swipeableCloseCounts.set(rowId, prev + 1);
    },
    openLeft: () => {},
    openRight: () => {},
    reset: () => {},
  }), [rowId]);

  return React.createElement("ReanimatedSwipeable", props, props.children);
});

export default ReanimatedSwipeable;
`,
  ],
  [
    "react-native-worklets",
    `
export const scheduleOnRN = (fn, ...args) => fn(...args);
export const runOnJS = (fn) => fn;
`,
  ],
  [
    "react-native-screens",
    `
import React from "react";
export const FullWindowOverlay = ({ children }) => React.createElement("FullWindowOverlay", null, children);
`,
  ],
  [
    "react-native-safe-area-context",
    `
import React from "react";
export const SafeAreaInsetsContext = React.createContext({ top: 0, right: 0, bottom: 0, left: 0 });
export const useSafeAreaInsets = () => ({ top: 0, right: 0, bottom: 0, left: 0 });
`,
  ],
  [
    "react-native-keyboard-controller",
    `
import React from "react";
export const KeyboardAvoidingView = ({ children, ...props }) => React.createElement("KeyboardAvoidingView", props, children);
`,
  ],
  [
    "uniwind",
    `
export const withUniwind = (Comp) => Comp;
export const useUniwind = () => ({ theme: "light" });
export const useCSSVariable = (input) =>
  Array.isArray(input) ? input.map(() => "#000000") : "#000000";
`,
  ],
  [
    "lucide-react-native",
    `
import React from "react";
const makeIcon = (name) => (props) => React.createElement(name, props);
export const Archive = makeIcon("Archive");
export const BadgeCheck = makeIcon("BadgeCheck");
export const Bell = makeIcon("Bell");
export const BookOpen = makeIcon("BookOpen");
export const Calendar = makeIcon("Calendar");
export const CalendarPlus = makeIcon("CalendarPlus");
export const Check = makeIcon("Check");
export const CheckCircle2 = makeIcon("CheckCircle2");
export const ChevronDown = makeIcon("ChevronDown");
export const ChevronLeft = makeIcon("ChevronLeft");
export const ChevronRight = makeIcon("ChevronRight");
export const ChevronUp = makeIcon("ChevronUp");
export const Circle = makeIcon("Circle");
export const CircleAlert = makeIcon("CircleAlert");
export const CircleCheck = makeIcon("CircleCheck");
export const Clock = makeIcon("Clock");
export const EllipsisVertical = makeIcon("EllipsisVertical");
export const Eye = makeIcon("Eye");
export const EyeOff = makeIcon("EyeOff");
export const Info = makeIcon("Info");
export const Mail = makeIcon("Mail");
export const Minus = makeIcon("Minus");
export const Moon = makeIcon("Moon");
export const Pin = makeIcon("Pin");
export const Plus = makeIcon("Plus");
export const Search = makeIcon("Search");
export const Shield = makeIcon("Shield");
export const ShoppingCart = makeIcon("ShoppingCart");
export const Star = makeIcon("Star");
export const Sun = makeIcon("Sun");
export const Trash2 = makeIcon("Trash2");
export const TriangleAlert = makeIcon("TriangleAlert");
export const X = makeIcon("X");
`,
  ],
  [
    "@expo/ui",
    `
import React from "react";
import { createHostComponent } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};
export const Host = createHostComponent("ExpoUIHost");
export const BottomSheet = createHostComponent("ExpoUIBottomSheet");
export const Picker = createHostComponent("ExpoUIPicker");
export const DateTimePicker = createHostComponent("ExpoUIDateTimePicker");
export const Switch = createHostComponent("ExpoUISwitch");
export const Slider = createHostComponent("ExpoUISlider");
export const Button = createHostComponent("ExpoUIButton");
export const Text = createHostComponent("ExpoUIText");
export const ContextMenu = createHostComponent("ExpoUIContextMenu");
`,
  ],
  [
    "@expo/ui/swift-ui",
    `
import React from "react";
import { createHostComponent } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};
export const Host = createHostComponent("SwiftUIHost");
export const BottomSheet = createHostComponent("SwiftUIBottomSheet");
export const Picker = createHostComponent("SwiftUIPicker");
export const DatePicker = createHostComponent("SwiftUIDatePicker");
export const Text = createHostComponent("SwiftUIText");
export const Button = createHostComponent("SwiftUIButton");
export const Group = createHostComponent("SwiftUIGroup");
export const VStack = createHostComponent("SwiftUIVStack");
export const HStack = createHostComponent("SwiftUIHStack");
export const RNHostView = createHostComponent("SwiftUIRNHostView");
`,
  ],
  [
    "@expo/ui/swift-ui/modifiers",
    `
export const tint = (color) => ({ type: "tint", color });
export const pickerStyle = (style) => ({ type: "pickerStyle", style });
export const datePickerStyle = (style) => ({ type: "datePickerStyle", style });
export const tag = (value) => ({ type: "tag", value });
export const frame = (opts) => ({ type: "frame", opts });
export const ignoreSafeArea = (opts) => ({ type: "ignoreSafeArea", opts });
export const presentationBackground = (v) => ({ type: "presentationBackground", v });
export const presentationDetents = (detents) => ({ type: "presentationDetents", detents });
export const presentationDragIndicator = (v) => ({ type: "presentationDragIndicator", v });
export const presentationSizing = (v) => ({ type: "presentationSizing", v });
export const interactiveDismissDisabled = (v) => ({ type: "interactiveDismissDisabled", v });
export const disabled = (v) => ({ type: "disabled", v });
export const labelsHidden = () => ({ type: "labelsHidden" });
export const fixedSize = () => ({ type: "fixedSize" });
export const padding = (v) => ({ type: "padding", v });
`,
  ],
  [
    "@expo/ui/jetpack-compose",
    `
import React from "react";
import { createHostComponent } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};
export const Host = createHostComponent("ComposeHost");
export const ModalBottomSheet = createHostComponent("ComposeModalBottomSheet");
export const Switch = createHostComponent("ComposeSwitch");
export const DatePicker = createHostComponent("ComposeDatePicker");
export const TimePicker = createHostComponent("ComposeTimePicker");
export const DropdownMenu = createHostComponent("ComposeDropdownMenu");
export const DropdownMenuItem = createHostComponent("ComposeDropdownMenuItem");
export const Text = createHostComponent("ComposeText");
`,
  ],
  [
    "@expo/ui/jetpack-compose/modifiers",
    `
export const testID = (id) => ({ type: "testID", id });
export const fillMaxWidth = () => ({ type: "fillMaxWidth" });
`,
  ],
  [
    "react-native-svg",
    `
import { createHostComponent } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};
export const Svg = createHostComponent("Svg");
export const Path = createHostComponent("Path");
export const Circle = createHostComponent("Circle");
export const Rect = createHostComponent("Rect");
export const Line = createHostComponent("Line");
export const Polyline = createHostComponent("Polyline");
export default Svg;
`,
  ],
  [
    "expo-blur",
    `
import { createHostComponent } from ${JSON.stringify(pathToFileURL(path.join(testDir, "mocks.mjs")).href)};
export const BlurView = createHostComponent("BlurView");
export const BlurTargetView = createHostComponent("BlurTargetView");
`,
  ],
]);

function resolveTsFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ios.tsx`,
    `${basePath}.ios.ts`,
    `${basePath}.tsx`,
    `${basePath}.ts`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

const VIRTUAL_PREFIX = `${pathToFileURL(path.join(testDir, "__virtual__")).href}/`;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (VIRTUAL_MOCKS.has(specifier)) {
      return {
        shortCircuit: true,
        url: `${VIRTUAL_PREFIX}${encodeURIComponent(specifier)}.mjs`,
      };
    }

    if (specifier.startsWith("@/registry/ui/")) {
      const target = resolveTsFile(
        path.join(
          rnRoot,
          "components",
          specifier.slice("@/registry/ui/".length)
        )
      );
      if (target) {
        return { shortCircuit: true, url: pathToFileURL(target).href };
      }
    }

    if (specifier.startsWith("@/registry/lib/")) {
      const target = resolveTsFile(
        path.join(rnRoot, "lib", specifier.slice("@/registry/lib/".length))
      );
      if (target) {
        return { shortCircuit: true, url: pathToFileURL(target).href };
      }
    }

    if (specifier.startsWith("@/registry/hooks/")) {
      const target = resolveTsFile(
        path.join(rnRoot, "hooks", specifier.slice("@/registry/hooks/".length))
      );
      if (target) {
        return { shortCircuit: true, url: pathToFileURL(target).href };
      }
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const target = resolveTsFile(path.resolve(parentDir, specifier));
      if (target) {
        return { shortCircuit: true, url: pathToFileURL(target).href };
      }
    }

    return nextResolve(specifier, context);
  },

  load(url, context, nextLoad) {
    if (url.startsWith(VIRTUAL_PREFIX)) {
      const name = decodeURIComponent(
        url.slice(VIRTUAL_PREFIX.length, -".mjs".length)
      );
      return {
        format: "module",
        shortCircuit: true,
        source: VIRTUAL_MOCKS.get(name),
      };
    }

    if (
      url.startsWith("file:") &&
      (url.endsWith(".ts") || url.endsWith(".tsx"))
    ) {
      const filePath = fileURLToPath(url);
      const source = fs.readFileSync(filePath, "utf8");
      const transpiled = ts.transpileModule(source, {
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
        },
        fileName: filePath,
      });

      return {
        format: "module",
        shortCircuit: true,
        source: transpiled.outputText,
      };
    }

    return nextLoad(url, context);
  },
});

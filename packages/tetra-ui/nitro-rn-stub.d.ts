// Monorepo-only type stub so uniwind's RN type imports don't pull hoisted
// react-native/src/types/globals.d.ts into NitroUI's TypeScript program
// (where nitro-ui-tgfx declares its own global `require`).
export type TextStyle = Record<string, unknown>;
export type ViewStyle = Record<string, unknown>;
export type ImageStyle = Record<string, unknown>;
export type StyleProp<T> = T | T[] | null | undefined | false;
export type ColorValue = string | number;

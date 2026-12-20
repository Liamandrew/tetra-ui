import React from "react";

export const mockState = {
  withRepeatCalls: 0,
  cancelAnimationCalls: 0,
  withTimingCalls: 0,
  withSpringCalls: 0,
  lastSpringCallback: null,
  lastTimingCallback: null,
  lastPanGestureConfig: null,
  swipeableCloseCounts: new Map(),
  reset() {
    this.withRepeatCalls = 0;
    this.cancelAnimationCalls = 0;
    this.withTimingCalls = 0;
    this.withSpringCalls = 0;
    this.lastSpringCallback = null;
    this.lastTimingCallback = null;
    this.lastPanGestureConfig = null;
    this.swipeableCloseCounts.clear();
  },
};

export function createHostComponent(name) {
  const Component = React.forwardRef(function HostComponent(props, ref) {
    return React.createElement(name, { ...props, ref });
  });
  Component.displayName = name;
  return Component;
}

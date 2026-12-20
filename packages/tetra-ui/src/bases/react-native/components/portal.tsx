import { Fragment, useCallback, useEffect, useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { FullWindowOverlay } from "react-native-screens";

// Constants
const DEFAULT_PORTAL_HOST = "TETRA_UI_DEFAULT_HOST_NAME";
const EMPTY_PORTAL_MAP: ReadonlyMap<string, React.ReactNode> = new Map();

// Types
type PortalHostProps = {
  name?: string;
};

type PortalProps = {
  name: string;
  hostName?: string;
  children: React.ReactNode;
};

type PortalMap = Map<string, React.ReactNode>;

type PortalListener = () => void;

// Components
export const PortalWindow =
  Platform.OS === "ios" ? FullWindowOverlay : Fragment;

export const PortalHost = ({ name = DEFAULT_PORTAL_HOST }: PortalHostProps) => {
  const portal = usePortalHostMap(name);

  if (portal.size === 0) {
    return null;
  }

  return <>{Array.from(portal.values())}</>;
};

export const Portal = ({
  name,
  hostName = DEFAULT_PORTAL_HOST,
  children,
}: PortalProps) => {
  useEffect(() => {
    updatePortal(hostName, name, children);
  }, [hostName, name, children]);

  useEffect(() => {
    return () => {
      removePortal(hostName, name);
    };
  }, [hostName, name]);

  return null;
};

// Hooks
const usePortalHostMap = (hostName: string) => {
  const subscribe = useCallback(
    (onStoreChange: PortalListener) => subscribeHost(hostName, onStoreChange),
    [hostName]
  );

  const getSnapshot = useCallback(() => getHostSnapshot(hostName), [hostName]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
};

// Utils
const hostPortals = new Map<string, PortalMap>();
const hostListeners = new Map<string, Set<PortalListener>>();

const getHostSnapshot = (
  hostName: string
): ReadonlyMap<string, React.ReactNode> => {
  return hostPortals.get(hostName) ?? EMPTY_PORTAL_MAP;
};

const subscribeHost = (hostName: string, listener: PortalListener) => {
  let listeners = hostListeners.get(hostName);
  if (!listeners) {
    listeners = new Set();
    hostListeners.set(hostName, listeners);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      hostListeners.delete(hostName);
    }
  };
};

const notifyHostListeners = (hostName: string) => {
  const listeners = hostListeners.get(hostName);
  if (!listeners) {
    return;
  }

  for (const listener of listeners) {
    listener();
  }
};

const updatePortal = (
  hostName: string,
  name: string,
  content: React.ReactNode
) => {
  const current = hostPortals.get(hostName);
  if (current?.has(name) && Object.is(current.get(name), content)) {
    return;
  }

  const updatedPortal = new Map(current);
  updatedPortal.set(name, content);
  hostPortals.set(hostName, updatedPortal);
  notifyHostListeners(hostName);
};

const removePortal = (hostName: string, name: string) => {
  const current = hostPortals.get(hostName);
  if (!current?.has(name)) {
    return;
  }

  const updatedPortal = new Map(current);
  updatedPortal.delete(name);
  if (updatedPortal.size === 0) {
    hostPortals.delete(hostName);
  } else {
    hostPortals.set(hostName, updatedPortal);
  }
  notifyHostListeners(hostName);
};

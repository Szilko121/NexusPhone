import { useEffect, useRef } from "react";

interface NuiMessageData<T = unknown> {
  action: string;
  payload?: T;
  [key: string]: any;
}

type NuiHandler<T = any> = (data: T) => void;

/**
 * Custom React hook to listen for window messages sent from FiveM SendNUIMessage
 */
export function useNuiEvent<T = any>(action: string, handler: NuiHandler<T>) {
  const savedHandler = useRef<NuiHandler<T>>(handler);

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (event: MessageEvent<NuiMessageData<T>>) => {
      const { action: eventAction, payload, ...rest } = event.data || {};

      if (eventAction === action) {
        if (payload !== undefined) {
          savedHandler.current(payload);
        } else {
          savedHandler.current(rest as unknown as T);
        }
      }
    };

    window.addEventListener("message", eventListener);
    return () => window.removeEventListener("message", eventListener);
  }, [action]);
}

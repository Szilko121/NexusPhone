import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { PHONE_CONFIG } from "../config";

export type UnlockIntent = {
  appId: string;
  payload?: any;
};

type PhoneCoreContextType = {
  locked: boolean;
  lock: () => void;
  unlock: (pin?: string) => boolean;
  currentApp: string | null;
  appPayload: any;
  openApp: (id: string, payload?: any) => void;
  closeApp: () => void;
  phoneNumber: string;
  setPhoneNumber: (number: string) => void;

  // Deep linking & Intent
  pendingUnlockIntent: UnlockIntent | null;
  setPendingUnlockIntent: (intent: UnlockIntent | null) => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
};

const PhoneCoreContext = createContext<PhoneCoreContextType | null>(null);

export function PhoneCoreProvider({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(PHONE_CONFIG.lockOnOpen);
  const [currentApp, setCurrentApp] = useState<string | null>(null);
  const [appPayload, setAppPayload] = useState<any>(null);
  const [phoneNumber, setPhoneNumberState] = useState<string>("555-0199");
  const [pendingUnlockIntent, setPendingUnlockIntent] = useState<UnlockIntent | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  const lock = useCallback(() => {
    setLocked(true);
    setCurrentApp(null);
    setAppPayload(null);
  }, []);

  const openApp = useCallback((id: string, payload?: any) => {
    setCurrentApp(id);
    setAppPayload(payload ?? null);
  }, []);

  const closeApp = useCallback(() => {
    setCurrentApp(null);
    setAppPayload(null);
    setActiveConversationId(null);
  }, []);

  const unlock = useCallback((pin?: string) => {
    if (pin !== undefined && pin !== PHONE_CONFIG.pin) return false;
    setLocked(false);

    if (pendingUnlockIntent) {
      const intent = pendingUnlockIntent;
      setPendingUnlockIntent(null);
      openApp(intent.appId, intent.payload);
    }
    return true;
  }, [pendingUnlockIntent, openApp]);

  const setPhoneNumber = useCallback((num: string) => {
    setPhoneNumberState(num);
  }, []);

  return (
    <PhoneCoreContext.Provider
      value={{
        locked,
        lock,
        unlock,
        currentApp,
        appPayload,
        openApp,
        closeApp,
        phoneNumber,
        setPhoneNumber,
        pendingUnlockIntent,
        setPendingUnlockIntent,
        activeConversationId,
        setActiveConversationId,
      }}
    >
      {children}
    </PhoneCoreContext.Provider>
  );
}

export function usePhoneCoreStore() {
  const ctx = useContext(PhoneCoreContext);
  if (!ctx) throw new Error("usePhoneCoreStore must be used inside <PhoneCoreProvider>");
  return ctx;
}


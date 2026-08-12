import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { PHONE_APPS, type PhoneApp } from "../apps";

type AppsContextType = {
  apps: PhoneApp[];
  setApps: (apps: PhoneApp[]) => void;
  badges: Record<string, number>;
  setBadge: (appId: string, count: number) => void;
};

const AppsContext = createContext<AppsContextType | null>(null);

export function AppsProvider({ children }: { children: ReactNode }) {
  const [apps, setAppsState] = useState<PhoneApp[]>(PHONE_APPS);
  const [badges, setBadgesState] = useState<Record<string, number>>({});

  const setBadge = useCallback((appId: string, count: number) => {
    setBadgesState((prev) => ({ ...prev, [appId]: count }));
  }, []);

  return (
    <AppsContext.Provider
      value={{
        apps,
        setApps: setAppsState,
        badges,
        setBadge,
      }}
    >
      {children}
    </AppsContext.Provider>
  );
}

export function useAppsStore() {
  const ctx = useContext(AppsContext);
  if (!ctx) throw new Error("useAppsStore must be used inside <AppsProvider>");
  return ctx;
}

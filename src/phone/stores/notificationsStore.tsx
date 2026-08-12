import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { SEED_NOTIFICATIONS } from "../data";
import type { PhoneNotification } from "../types";

const now = () =>
  new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" });

const uid = () => Math.random().toString(36).slice(2, 10);

type NotificationsContextType = {
  notifications: PhoneNotification[];
  latestHeadsUp: PhoneNotification | null;
  setNotifications: (n: PhoneNotification[]) => void;
  notify: (n: Omit<PhoneNotification, "id" | "time"> & { time?: string }) => void;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
  clearHeadsUp: () => void;
};

const NotificationsContext = createContext<NotificationsContextType | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotificationsState] = useState<PhoneNotification[]>(SEED_NOTIFICATIONS);
  const [latestHeadsUp, setLatestHeadsUp] = useState<PhoneNotification | null>(null);

  const notify = useCallback((n: Omit<PhoneNotification, "id" | "time"> & { time?: string }) => {
    const newNotif: PhoneNotification = { id: uid(), time: n.time ?? now(), ...n };
    setNotificationsState((prev) => [newNotif, ...prev].slice(0, 30));
    setLatestHeadsUp(newNotif);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotificationsState((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotificationsState([]);
  }, []);

  const clearHeadsUp = useCallback(() => {
    setLatestHeadsUp(null);
  }, []);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        latestHeadsUp,
        setNotifications: setNotificationsState,
        notify,
        dismissNotification,
        clearNotifications,
        clearHeadsUp,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotificationsStore() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotificationsStore must be used inside <NotificationsProvider>");
  return ctx;
}

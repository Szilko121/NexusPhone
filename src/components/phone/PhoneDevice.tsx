import { useEffect, useState } from "react";
import { PhoneFrame } from "./PhoneFrame";
import { HomeScreen } from "./HomeScreen";
import { LockScreen } from "./LockScreen";
import { NotificationCenter } from "./NotificationCenter";
import { CallOverlay } from "./CallOverlay";
import { HeadsUpNotification } from "./HeadsUpNotification";
import { getApp } from "@/phone/apps";
import { getFrame } from "@/phone/frames";
import { usePhone } from "@/phone/store";

export function PhoneDevice() {
  const { frameId, locked, currentApp, openApp, closeApp, dark, brightness } = usePhone();
  const [ncOpen, setNcOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const app = currentApp ? getApp(currentApp) : undefined;
  const Screen = app?.screen;

  return (
    <PhoneFrame spec={getFrame(frameId)}>
      <div
        style={{ filter: `brightness(${brightness}%)` }}
        className="relative h-full w-full overflow-hidden transition-[filter] duration-150"
      >
        {locked ? (
          <LockScreen />
        ) : Screen ? (
          <Screen onBack={closeApp} />
        ) : (
          <HomeScreen onOpen={openApp} onPullDown={() => setNcOpen(true)} />
        )}

        {/* Heads Up Banner overlay when in apps */}
        <HeadsUpNotification />

        {/* Notification shade with real-time gesture dragging */}
        {!locked && (
          <NotificationCenter
            open={ncOpen}
            onOpen={() => setNcOpen(true)}
            onClose={() => setNcOpen(false)}
          />
        )}

        {/* Fullscreen Call overlay */}
        <CallOverlay />
      </div>
    </PhoneFrame>
  );
}

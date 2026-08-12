import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { PHONE_CONFIG } from "../config";
import { DICTIONARIES, type Locale, type TranslationKey } from "../i18n/dictionaries";
import { isFiveMEnv } from "@/lib/nui";

export type SoundMode = "ring" | "vibrate" | "silent";
export type NotificationPrivacy = "always" | "when_unlocked" | "never";

type SettingsContextType = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  frameId: string;
  setFrameId: (id: string) => void;
  allowFrameChange: boolean;
  setAllowFrameChange: (v: boolean) => void;
  dark: boolean;
  setDark: (v: boolean) => void;
  t: (k: TranslationKey) => string;

  // Quick Settings & Privacy
  airplaneMode: boolean;
  setAirplaneMode: (v: boolean) => void;
  dndMode: boolean;
  setDndMode: (v: boolean) => void;
  soundMode: SoundMode;
  setSoundMode: (m: SoundMode) => void;
  brightness: number;
  setBrightness: (b: number) => void;
  nexusShare: boolean;
  setNexusShare: (v: boolean) => void;
  notificationPrivacy: NotificationPrivacy;
  setNotificationPrivacy: (p: NotificationPrivacy) => void;

  // LB-Phone Settings Extensions
  wallpaper: string;
  setWallpaper: (url: string) => void;
  lockWallpaper: string;
  setLockWallpaper: (url: string) => void;
  ringtone: string;
  setRingtone: (r: string) => void;
  notificationTone: string;
  setNotificationTone: (t: string) => void;
  ringtoneVolume: number;
  setRingtoneVolume: (v: number) => void;
  notificationVolume: number;
  setNotificationVolume: (v: number) => void;
  phoneScale: number;
  setPhoneScale: (s: number) => void;
  pinCode: string;
  setPinCode: (pin: string) => void;
  streamerMode: boolean;
  setStreamerMode: (v: boolean) => void;
  openKeybind: string;
  setOpenKeybind: (k: string) => void;
  isFiveMConnected: boolean;
  serverResourceName: string;
};

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(PHONE_CONFIG.locale);
  const [frameId, setFrameIdState] = useState(PHONE_CONFIG.defaultFrame);
  const [allowFrameChange, setAllowFrameChange] = useState<boolean>(PHONE_CONFIG.allowFrameChange);
  const [dark, setDarkState] = useState(PHONE_CONFIG.darkMode);

  // Quick Settings
  const [airplaneMode, setAirplaneModeState] = useState(false);
  const [dndMode, setDndModeState] = useState(false);
  const [soundMode, setSoundModeState] = useState<SoundMode>("ring");
  const [brightness, setBrightnessState] = useState(100);
  const [nexusShare, setNexusShareState] = useState(false);
  const [notificationPrivacy, setNotificationPrivacyState] = useState<NotificationPrivacy>("when_unlocked");

  // LB-Phone Extended Settings
  const [wallpaper, setWallpaperState] = useState<string>("/assets/city-bg.jpg");
  const [lockWallpaper, setLockWallpaperState] = useState<string>("/assets/city-bg.jpg");
  const [ringtone, setRingtoneState] = useState<string>("Marimba (iOS Classic)");
  const [notificationTone, setNotificationToneState] = useState<string>("Aurora Note");
  const [ringtoneVolume, setRingtoneVolumeState] = useState<number>(80);
  const [notificationVolume, setNotificationVolumeState] = useState<number>(85);
  const [phoneScale, setPhoneScaleState] = useState<number>(100);
  const [pinCode, setPinCodeState] = useState<string>("1234");
  const [streamerMode, setStreamerModeState] = useState<boolean>(false);
  const [openKeybind, setOpenKeybindState] = useState<string>("F8");
  const [isFiveMConnected] = useState<boolean>(isFiveMEnv());
  const [serverResourceName] = useState<string>(
    typeof window !== "undefined" && (window as any).GetParentResourceName
      ? (window as any).GetParentResourceName()
      : "lb-phone-fivem-standalone"
  );

  useEffect(() => {
    const f = localStorage.getItem("nexus-phone-frame");
    if (f) setFrameIdState(f);
    const l = localStorage.getItem("nexus-phone-locale");
    if (l === "hu" || l === "en") setLocaleState(l);
    const d = localStorage.getItem("nexus-phone-dark");
    if (d) setDarkState(d === "1");
    const np = localStorage.getItem("nexus-phone-notif-privacy");
    if (np === "always" || np === "when_unlocked" || np === "never") setNotificationPrivacyState(np);

    const wp = localStorage.getItem("lb-phone-wallpaper");
    if (wp) setWallpaperState(wp);
    const lwp = localStorage.getItem("lb-phone-lock-wallpaper");
    if (lwp) setLockWallpaperState(lwp);
    const rt = localStorage.getItem("lb-phone-ringtone");
    if (rt) setRingtoneState(rt);
    const nt = localStorage.getItem("lb-phone-notif-tone");
    if (nt) setNotificationToneState(nt);
    const rv = localStorage.getItem("lb-phone-ring-vol");
    if (rv) setRingtoneVolumeState(Number(rv));
    const nv = localStorage.getItem("lb-phone-notif-vol");
    if (nv) setNotificationVolumeState(Number(nv));
    const ps = localStorage.getItem("lb-phone-scale");
    if (ps) setPhoneScaleState(Number(ps));
    const pin = localStorage.getItem("lb-phone-pin");
    if (pin) setPinCodeState(pin);
    const sm = localStorage.getItem("lb-phone-streamer");
    if (sm) setStreamerModeState(sm === "1");
    const kb = localStorage.getItem("lb-phone-keybind");
    if (kb) setOpenKeybindState(kb);
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("nexus-phone-locale", l);
  }, []);

  const setFrameId = useCallback((id: string) => {
    setFrameIdState(id);
    localStorage.setItem("nexus-phone-frame", id);
  }, []);

  const setDark = useCallback((v: boolean) => {
    setDarkState(v);
    localStorage.setItem("nexus-phone-dark", v ? "1" : "0");
  }, []);

  const setAirplaneMode = useCallback((v: boolean) => setAirplaneModeState(v), []);
  const setDndMode = useCallback((v: boolean) => setDndModeState(v), []);
  const setSoundMode = useCallback((m: SoundMode) => setSoundModeState(m), []);
  const setBrightness = useCallback((b: number) => setBrightnessState(b), []);
  const setNexusShare = useCallback((v: boolean) => setNexusShareState(v), []);
  const setNotificationPrivacy = useCallback((p: NotificationPrivacy) => {
    setNotificationPrivacyState(p);
    localStorage.setItem("nexus-phone-notif-privacy", p);
  }, []);

  const setWallpaper = useCallback((url: string) => {
    setWallpaperState(url);
    localStorage.setItem("lb-phone-wallpaper", url);
  }, []);

  const setLockWallpaper = useCallback((url: string) => {
    setLockWallpaperState(url);
    localStorage.setItem("lb-phone-lock-wallpaper", url);
  }, []);

  const setRingtone = useCallback((r: string) => {
    setRingtoneState(r);
    localStorage.setItem("lb-phone-ringtone", r);
  }, []);

  const setNotificationTone = useCallback((t: string) => {
    setNotificationToneState(t);
    localStorage.setItem("lb-phone-notif-tone", t);
  }, []);

  const setRingtoneVolume = useCallback((v: number) => {
    setRingtoneVolumeState(v);
    localStorage.setItem("lb-phone-ring-vol", String(v));
  }, []);

  const setNotificationVolume = useCallback((v: number) => {
    setNotificationVolumeState(v);
    localStorage.setItem("lb-phone-notif-vol", String(v));
  }, []);

  const setPhoneScale = useCallback((s: number) => {
    setPhoneScaleState(s);
    localStorage.setItem("lb-phone-scale", String(s));
  }, []);

  const setPinCode = useCallback((pin: string) => {
    setPinCodeState(pin);
    localStorage.setItem("lb-phone-pin", pin);
  }, []);

  const setStreamerMode = useCallback((v: boolean) => {
    setStreamerModeState(v);
    localStorage.setItem("lb-phone-streamer", v ? "1" : "0");
  }, []);

  const setOpenKeybind = useCallback((k: string) => {
    setOpenKeybindState(k);
    localStorage.setItem("lb-phone-keybind", k);
  }, []);

  const t = useCallback(
    (k: TranslationKey) => DICTIONARIES[locale][k] ?? DICTIONARIES.hu[k] ?? k,
    [locale],
  );

  return (
    <SettingsContext.Provider
      value={{
        locale,
        setLocale,
        frameId,
        setFrameId,
        allowFrameChange,
        setAllowFrameChange,
        dark,
        setDark,
        t,
        airplaneMode,
        setAirplaneMode,
        dndMode,
        setDndMode,
        soundMode,
        setSoundMode,
        brightness,
        setBrightness,
        nexusShare,
        setNexusShare,
        notificationPrivacy,
        setNotificationPrivacy,
        wallpaper,
        setWallpaper,
        lockWallpaper,
        setLockWallpaper,
        ringtone,
        setRingtone,
        notificationTone,
        setNotificationTone,
        ringtoneVolume,
        setRingtoneVolume,
        notificationVolume,
        setNotificationVolume,
        phoneScale,
        setPhoneScale,
        pinCode,
        setPinCode,
        streamerMode,
        setStreamerMode,
        openKeybind,
        setOpenKeybind,
        isFiveMConnected,
        serverResourceName,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsStore() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettingsStore must be used inside <SettingsProvider>");
  return ctx;
}


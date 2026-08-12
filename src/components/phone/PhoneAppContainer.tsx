import { useEffect, useState } from "react";
import { PhoneDevice } from "./PhoneDevice";
import {
  useContactsStore,
  useMessagesStore,
  useCallsStore,
  useNotificationsStore,
  useGalleryStore,
  useSettingsStore,
  usePhoneCoreStore,
  useBankStore,
  useAppsStore,
} from "@/phone/store";
import { fetchNui, isFiveMBuildMode, isFiveMEnv } from "@/lib/nui";
import { Smartphone, Eye, EyeOff, Radio } from "lucide-react";

export function PhoneAppContainer() {
  const { setLocale, setFrameId, setAllowFrameChange } = useSettingsStore();
  const { lock, setPhoneNumber } = usePhoneCoreStore();
  const { notify, setNotifications } = useNotificationsStore();
  const { setContacts } = useContactsStore();
  const { setConversations, receiveIncomingMessage } = useMessagesStore();
  const { setCallHistory, receiveCall, endCall } = useCallsStore();
  const { setPhotos } = useGalleryStore();
  const { setBankData } = useBankStore();
  const { setBadge } = useAppsStore();

  const [visible, setVisible] = useState(true);
  const isFiveM = isFiveMEnv();
  const isFiveMBuild = isFiveMBuildMode();

  // On mount in FiveM, request configuration and initial data from Lua client
  useEffect(() => {
    if (isFiveM) {
      fetchNui<{
        locale?: string;
        defaultFrame?: string;
        allowFrameChange?: boolean;
        phoneNumber?: string;
        contacts?: any[];
        conversations?: any[];
        callHistory?: any[];
        notifications?: any[];
        bankData?: any;
        photos?: any[];
      }>("getPhoneData").then((data) => {
        if (!data) return;
        if (data.locale === "hu" || data.locale === "en") setLocale(data.locale);
        if (data.defaultFrame) setFrameId(data.defaultFrame);
        if (typeof data.allowFrameChange === "boolean") setAllowFrameChange(data.allowFrameChange);
        if (data.phoneNumber) setPhoneNumber(data.phoneNumber);
        if (Array.isArray(data.contacts)) setContacts(data.contacts);
        if (Array.isArray(data.conversations)) setConversations(data.conversations);
        if (Array.isArray(data.callHistory)) setCallHistory(data.callHistory);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        if (Array.isArray(data.photos)) setPhotos(data.photos);
        if (data.bankData) setBankData(data.bankData);
      });
    }
  }, [isFiveM, setLocale, setFrameId, setAllowFrameChange, setPhoneNumber, setContacts, setConversations, setCallHistory, setNotifications, setPhotos, setBankData]);

  // NUI Message Listener to keep isolated stores in sync with server source of truth
  useEffect(() => {
    const handleNuiMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || !data.action) return;

      switch (data.action) {
        case "setVisible":
          setVisible(Boolean(data.visible));
          break;
        case "lock":
          lock();
          break;
        case "setPhoneNumber":
          if (data.payload) setPhoneNumber(data.payload);
          break;
        case "notification":
          if (data.payload) notify(data.payload);
          break;
        case "setContacts":
          if (Array.isArray(data.payload)) setContacts(data.payload);
          break;
        case "setConversations":
          if (Array.isArray(data.payload)) setConversations(data.payload);
          break;
        case "receiveMessage":
          if (data.payload) receiveIncomingMessage(data.payload);
          break;
        case "setCallHistory":
          if (Array.isArray(data.payload)) setCallHistory(data.payload);
          break;
        case "setNotifications":
          if (Array.isArray(data.payload)) setNotifications(data.payload);
          break;
        case "setPhotos":
          if (Array.isArray(data.payload)) setPhotos(data.payload);
          break;
        case "setBankData":
          if (data.payload) setBankData(data.payload);
          break;
        case "receiveCall":
          if (data.payload?.number) receiveCall(data.payload.number, data.payload.name);
          break;
        case "endCall":
          endCall();
          break;
        case "setBadge":
          if (data.payload?.appId) setBadge(data.payload.appId, data.payload.count ?? 0);
          break;
      }
    };

    window.addEventListener("message", handleNuiMessage);
    return () => window.removeEventListener("message", handleNuiMessage);
  }, [notify, lock, setContacts, setConversations, setCallHistory, setNotifications, setPhotos, setBankData, receiveCall, endCall, setBadge]);

  // ESC Key Listener for FiveM close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFiveM) {
          setVisible(false);
          fetchNui("close");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFiveM]);

  // FiveM Mode: transparent full-screen overlay with bottom-right alignment
  if (isFiveMBuild || isFiveM) {
    if (!visible) return null;

    return (
      <div className="fixed inset-0 w-full h-full flex items-end justify-end p-4 sm:p-6 bg-transparent pointer-events-auto select-none overflow-hidden z-50">
        <PhoneDevice />
      </div>
    );
  }

  // Browser / Lovable Preview Mode
  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-slate-900/90 dark:bg-slate-950 p-2 sm:p-4 md:p-6 overflow-hidden select-none relative">
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-slate-800/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-slate-700/60 text-xs font-medium text-slate-300 shadow-lg z-50">
        <span className="flex items-center gap-1.5 text-emerald-400">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Browser Preview Mode
        </span>
        <span className="text-slate-600">|</span>
        <span className="text-slate-400 flex items-center gap-1">
          <Smartphone className="w-3.5 h-3.5 text-amber-400" />
          FiveM Production Ready
        </span>
        <button
          onClick={() => setVisible((v) => !v)}
          className="ml-2 flex items-center gap-1 px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-white transition-colors"
          title="Toggle phone visibility"
        >
          {visible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          {visible ? "Elrejtés" : "Megjelenítés"}
        </button>
      </div>

      {visible ? (
        <PhoneDevice />
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 text-slate-400 bg-slate-800/50 p-8 rounded-2xl border border-slate-700/50 max-w-sm text-center">
          <Smartphone className="w-12 h-12 text-slate-500" />
          <p className="text-sm font-medium text-slate-300">A telefon rejtett állapotban van (NUI hidden)</p>
          <button
            onClick={() => setVisible(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow transition-all"
          >
            Telefon megnyitása
          </button>
        </div>
      )}
    </div>
  );
}

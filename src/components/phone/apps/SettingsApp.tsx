import React, { useState } from "react";
import {
  Check,
  Smartphone,
  Globe,
  Moon,
  Lock,
  Bell,
  Info,
  Phone,
  Copy,
  Shield,
  Plane,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  Key,
  Server,
  Zap,
  Sliders,
  Code,
  Radio,
  ExternalLink,
  Play,
  Sparkles,
} from "lucide-react";
import { PHONE_FRAMES } from "@/phone/frames";
import { LOCALE_LABELS, type Locale } from "@/phone/i18n/dictionaries";
import { PHONE_CONFIG } from "@/phone/config";
import { usePhone } from "@/phone/store";
import { AppScreen } from "../AppScreen";
import { fetchNui } from "@/lib/nui";

// Available preset wallpapers
const WALLPAPER_PRESETS = [
  { id: "city", name: "Városi Éjszaka", url: "/assets/city-bg.jpg" },
  { id: "neon", name: "Cyber Neon", url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&auto=format&fit=crop&q=80" },
  { id: "sunset", name: "Gradiens Naplemente", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80" },
  { id: "space", name: "Mély Űr", url: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop&q=80" },
  { id: "mountain", name: "Hegyvidék", url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80" },
];

const RINGTONES = [
  "Marimba (Classic)",
  "Opening (Reflection)",
  "Radar (Digital)",
  "Chime (Soft Bell)",
  "Synth Wave (FiveM)",
  "Retro Phone",
];

const NOTIFICATION_TONES = [
  "Aurora Note",
  "Pop Drop",
  "Bamboo Chime",
  "Chord Bell",
  "Nexus Subtle",
];

const KEYBINDS = ["F8", "M", "ArrowUp", "F5", "F6"];

function Section({ icon: Icon, title, children }: { icon: typeof Globe; title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-app-blue" /> {title}
      </p>
      <div className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-icon)] border border-border">{children}</div>
    </div>
  );
}

function Row({
  label,
  hint,
  active,
  onClick,
  last,
  children,
}: {
  label: string;
  hint?: string;
  active?: boolean;
  onClick?: () => void;
  last?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
        onClick ? "cursor-pointer active:bg-muted" : ""
      } ${last ? "" : "border-b border-border"}`}
    >
      <div className="flex-1 min-w-0">
        <span className="block text-[14px] font-semibold text-foreground truncate">{label}</span>
        {hint && <span className="block text-[11px] text-muted-foreground mt-0.5">{hint}</span>}
      </div>
      {children}
      {active && <Check className="h-5 w-5 text-app-blue shrink-0" />}
    </div>
  );
}

export function SettingsApp({ onBack }: { onBack: () => void }) {
  const {
    t,
    locale,
    setLocale,
    frameId,
    setFrameId,
    allowFrameChange,
    dark,
    setDark,
    lock,
    notify,
    phoneNumber,
    airplaneMode,
    setAirplaneMode,
    dndMode,
    setDndMode,
    soundMode,
    setSoundMode,
    brightness,
    setBrightness,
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
    photos,
  } = usePhone();

  const [activeTab, setActiveTab] = useState<"general" | "sound" | "wallpaper" | "fivem" | "security">("general");
  const [selectedWpUrl, setSelectedWpUrl] = useState<string | null>(null);
  const [customWpUrl, setCustomWpUrl] = useState("");
  const [editingPin, setEditingPin] = useState(false);
  const [newPinInput, setNewPinInput] = useState("");
  const [exportCopied, setExportCopied] = useState(false);
  const [testStatus, setTestStatus] = useState<string | null>(null);

  // Synthesize sound preview for ringtone/notif tone
  const playSoundPreview = (frequency: number = 440, durationMs: number = 300) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime((ringtoneVolume / 100) * 0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch {
      // AudioContext fallback
    }
  };

  const handleTestFiveMTrigger = async (eventName: string) => {
    setTestStatus(`Esemény küldése: ${eventName}...`);
    const res = await fetchNui(eventName, { phone: phoneNumber, time: new Date().toISOString() });
    if (res) {
      setTestStatus(`Válasz érkezett (${eventName}): ${JSON.stringify(res)}`);
    } else {
      setTestStatus(`Esemény elküldve (${eventName}). NUI szimuláció rendben.`);
    }
    setTimeout(() => setTestStatus(null), 4000);
  };

  const applyWallpaper = (target: "home" | "lock" | "both", url: string) => {
    if (target === "home" || target === "both") {
      setWallpaper(url);
    }
    if (target === "lock" || target === "both") {
      setLockWallpaper(url);
    }

    const label =
      target === "home"
        ? "Kezdőképernyő"
        : target === "lock"
        ? "Zárolási képernyő"
        : "Kezdő- és Zárolási képernyő";

    notify({
      appId: "settings",
      title: "Háttérkép Beállítva!",
      body: `${label} háttérképe frissítve.`,
      tile: "bg-app-blue",
    });

    setSelectedWpUrl(null);
  };

  const fivemExportSnippet = `-- FiveM Szerver Integráció (server.lua)
exports["${serverResourceName}"]:RegisterServerCallback("phone:getPlayerData", function(source, cb)
    local xPlayer = ESX.GetPlayerFromId(source) -- Vagy QBCore.Functions.GetPlayer(source)
    cb({
        phoneNumber = "${phoneNumber}",
        bankBalance = 150000,
        cash = 2500
    })
end)

RegisterNetEvent("${serverResourceName}:sendSMS", function(targetNumber, message)
    TriggerClientEvent("${serverResourceName}:onReceiveSMS", -1, {
        sender = targetNumber,
        body = message
    })
end)`;

  return (
    <AppScreen title={t("settings")} onBack={onBack}>
      <div className="flex flex-col h-full">
        {/* Navigation Bar / Tabs */}
        <div className="flex items-center justify-between gap-1 px-3 py-2 border-b border-border bg-card/60 overflow-x-auto scrollbar-none shrink-0">
          {[
            { id: "general", label: "Általános", icon: Sliders },
            { id: "sound", label: "Hangok", icon: Volume2 },
            { id: "wallpaper", label: "Háttér", icon: ImageIcon },
            { id: "security", label: "Védelem", icon: Shield },
            { id: "fivem", label: "FiveM Szerver", icon: Server },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all ${
                  active
                    ? "bg-app-blue text-white shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* TAB 1: GENERAL */}
          {activeTab === "general" && (
            <>
              {/* Saját szám */}
              <Section icon={Phone} title={t("myInfo")}>
                <div className="flex items-center justify-between px-4 py-3 bg-card">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {t("myNumber")}
                    </span>
                    <span className={`block text-[17px] font-bold text-foreground mt-0.5 tracking-wide ${streamerMode ? "blur-sm select-none" : ""}`}>
                      {streamerMode ? "555-****" : phoneNumber}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(phoneNumber);
                      }
                      notify({
                        appId: "settings",
                        title: t("numberCopied"),
                        body: `${phoneNumber}`,
                        tile: "bg-app-blue",
                      });
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-app-blue/10 px-3 py-1.5 text-[12px] font-semibold text-app-blue hover:bg-app-blue/20 transition-colors active:scale-95"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t("copyNumber")}</span>
                  </button>
                </div>
              </Section>

              {/* Gyorstippek & Módok */}
              <Section icon={Shield} title="Kapcsolatok & Módok">
                <Row
                  label="Repülőgép Mód (Airplane Mode)"
                  hint="Minden bejövő és kimenő hívás/SMS tiltása"
                  active={airplaneMode}
                  onClick={() => setAirplaneMode(!airplaneMode)}
                />
                <Row
                  label="Ne Zavarjanak (DND)"
                  hint="Értesítési hangok és rezgés nélemítása"
                  active={dndMode}
                  onClick={() => setDndMode(!dndMode)}
                />
                <Row
                  label="Streamer Mód"
                  hint="Telefonszám és érzékeny adatok elhomályosítása"
                  active={streamerMode}
                  onClick={() => setStreamerMode(!streamerMode)}
                  last
                />
              </Section>

              {/* Telefon Méret / Scale */}
              <Section icon={Smartphone} title="Kijelző Méretezés">
                <div className="p-4 bg-card space-y-3">
                  <div className="flex justify-between items-center text-[13px] font-semibold">
                    <span>Telefonskála:</span>
                    <span className="text-app-blue font-bold">{phoneScale}%</span>
                  </div>
                  <input
                    type="range"
                    min="70"
                    max="120"
                    step="5"
                    value={phoneScale}
                    onChange={(e) => setPhoneScale(Number(e.target.value))}
                    className="w-full accent-app-blue cursor-pointer"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    A telefon teljes kijelzőméretének skálázása a képernyőn.
                  </p>
                </div>
              </Section>

              {/* Megjelenés & Nyelv */}
              <Section icon={Globe} title={t("language")}>
                {PHONE_CONFIG.availableLocales.map((l: Locale, i, arr) => (
                  <Row
                    key={l}
                    label={LOCALE_LABELS[l]}
                    active={locale === l}
                    onClick={() => setLocale(l)}
                    last={i === arr.length - 1}
                  />
                ))}
              </Section>

              <Section icon={Moon} title={t("appearance")}>
                <Row label={t("darkMode")} active={dark} onClick={() => setDark(!dark)} last />
              </Section>

              {/* Keret */}
              <Section icon={Smartphone} title={t("phoneFrame")}>
                {allowFrameChange ? (
                  PHONE_FRAMES.map((f, i, arr) => (
                    <Row
                      key={f.id}
                      label={`${f.brand} ${f.name}`}
                      hint={`${f.width}×${f.height} · ${f.notch === "dynamic-island" ? "Dynamic Island" : "Punch-hole"}`}
                      active={frameId === f.id}
                      onClick={() => setFrameId(f.id)}
                      last={i === arr.length - 1}
                    />
                  ))
                ) : (
                  <div className="p-4 text-xs font-medium text-muted-foreground">
                    Készülékhez kötött modell ({PHONE_FRAMES.find((f) => f.id === frameId)?.name ?? frameId})
                  </div>
                )}
              </Section>
            </>
          )}

          {/* TAB 2: SOUND & RINGTONES */}
          {activeTab === "sound" && (
            <>
              {/* Hangmód */}
              <Section icon={Volume2} title="Hangmód Választó">
                <div className="grid grid-cols-3 p-2 gap-2 bg-card">
                  {[
                    { id: "ring", label: "Hangos", icon: Volume2 },
                    { id: "vibrate", label: "Rezgés", icon: Radio },
                    { id: "silent", label: "Néma", icon: VolumeX },
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSel = soundMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSoundMode(m.id as any);
                          playSoundPreview(520, 200);
                        }}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all ${
                          isSel
                            ? "bg-app-blue text-white border-app-blue shadow-md"
                            : "bg-muted/40 border-border hover:bg-muted text-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5 mb-1" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </Section>

              {/* Hangerő csúszkák */}
              <Section icon={Sliders} title="Hangerő Beállítások">
                <div className="p-4 bg-card space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[13px] font-semibold">
                      <span>Csengőhang Hangerő:</span>
                      <span className="text-app-blue font-bold">{ringtoneVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={ringtoneVolume}
                      onChange={(e) => {
                        setRingtoneVolume(Number(e.target.value));
                        playSoundPreview(600, 150);
                      }}
                      className="w-full accent-app-blue cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-border">
                    <div className="flex justify-between items-center text-[13px] font-semibold">
                      <span>Értesítési Hangerő:</span>
                      <span className="text-app-blue font-bold">{notificationVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={notificationVolume}
                      onChange={(e) => {
                        setNotificationVolume(Number(e.target.value));
                        playSoundPreview(800, 150);
                      }}
                      className="w-full accent-app-blue cursor-pointer"
                    />
                  </div>
                </div>
              </Section>

              {/* Csengőhang választó */}
              <Section icon={Phone} title="Bejövő Hívás Csengőhang">
                {RINGTONES.map((rt, idx) => (
                  <Row
                    key={rt}
                    label={rt}
                    active={ringtone === rt}
                    onClick={() => {
                      setRingtone(rt);
                      playSoundPreview(440 + idx * 80, 400);
                    }}
                    last={idx === RINGTONES.length - 1}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playSoundPreview(440 + idx * 80, 500);
                      }}
                      className="p-1.5 rounded-lg bg-app-blue/10 text-app-blue hover:bg-app-blue/20 transition-colors"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                  </Row>
                ))}
              </Section>

              {/* Értesítési hang */}
              <Section icon={Bell} title="Üzenet & Értesítés Hang">
                {NOTIFICATION_TONES.map((nt, idx) => (
                  <Row
                    key={nt}
                    label={nt}
                    active={notificationTone === nt}
                    onClick={() => {
                      setNotificationTone(nt);
                      playSoundPreview(880 + idx * 100, 250);
                    }}
                    last={idx === NOTIFICATION_TONES.length - 1}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playSoundPreview(880 + idx * 100, 300);
                      }}
                      className="p-1.5 rounded-lg bg-app-blue/10 text-app-blue hover:bg-app-blue/20 transition-colors"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                  </Row>
                ))}
              </Section>
            </>
          )}

          {/* TAB 3: WALLPAPER & DISPLAY */}
          {activeTab === "wallpaper" && (
            <>
              {/* Jelenlegi Háttérképek Előnézete */}
              <Section icon={ImageIcon} title="Jelenlegi Háttérképek">
                <div className="p-3 grid grid-cols-2 gap-3 bg-card">
                  {/* Home Wallpaper Preview */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-bold text-foreground">📱 Kezdőképernyő</span>
                    <div className="relative rounded-xl overflow-hidden border-2 border-app-blue aspect-[9/16] max-h-[140px] shadow-sm">
                      <img src={wallpaper || "/assets/city-bg.jpg"} alt="Kezdőképernyő háttér" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-sm">
                          Kezdő
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Lock Wallpaper Preview */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-bold text-foreground">🔒 Zárolási Képernyő</span>
                    <div className="relative rounded-xl overflow-hidden border-2 border-app-blue/80 aspect-[9/16] max-h-[140px] shadow-sm">
                      <img src={lockWallpaper || "/assets/city-bg.jpg"} alt="Zárolási képernyő háttér" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-sm">
                          Zárolás
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Section>

              {/* Kép Kiválasztási / Alkalmazási Panel (ha ki van választva egy kép) */}
              {selectedWpUrl && (
                <div className="p-3 bg-app-blue/10 border border-app-blue/30 rounded-2xl space-y-2.5 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-app-blue">Kiválasztott Kép Alkalmazása:</span>
                    <button
                      type="button"
                      onClick={() => setSelectedWpUrl(null)}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                    >
                      Mégse
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <div className="w-12 h-20 rounded-lg overflow-hidden border border-app-blue/40 shrink-0">
                      <img src={selectedWpUrl} alt="Kiválasztva" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        onClick={() => applyWallpaper("home", selectedWpUrl)}
                        className="w-full py-1.5 bg-app-blue text-white text-[11px] font-bold rounded-lg hover:bg-app-blue/90 active:scale-98 transition-all"
                      >
                        📱 Kezdőképernyőnek
                      </button>
                      <button
                        type="button"
                        onClick={() => applyWallpaper("lock", selectedWpUrl)}
                        className="w-full py-1.5 bg-app-sky text-white text-[11px] font-bold rounded-lg hover:bg-app-sky/90 active:scale-98 transition-all"
                      >
                        🔒 Zárolási Képernyőnek
                      </button>
                      <button
                        type="button"
                        onClick={() => applyWallpaper("both", selectedWpUrl)}
                        className="w-full py-1.5 bg-emerald-600 text-white text-[11px] font-bold rounded-lg hover:bg-emerald-700 active:scale-98 transition-all"
                      >
                        📱🔒 Mindkettőnek
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Preset háttérképek */}
              <Section icon={ImageIcon} title="Háttérkép Választó (Presets)">
                <div className="p-3 grid grid-cols-2 gap-3 bg-card">
                  {WALLPAPER_PRESETS.map((p) => {
                    const isHome = wallpaper === p.url;
                    const isLock = lockWallpaper === p.url;

                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedWpUrl(p.url)}
                        className={`relative group rounded-xl overflow-hidden border-2 cursor-pointer transition-all aspect-[9/16] max-h-[160px] ${
                          selectedWpUrl === p.url
                            ? "border-app-blue ring-2 ring-app-blue/50"
                            : isHome || isLock
                            ? "border-emerald-500"
                            : "border-border hover:border-foreground/30"
                        }`}
                      >
                        <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 flex justify-between items-end">
                          <p className="text-[11px] font-bold text-white leading-tight">{p.name}</p>
                        </div>

                        {/* Badges */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                          {isHome && (
                            <span className="text-[9px] font-bold text-white bg-app-blue px-1.5 py-0.5 rounded-full shadow-md">
                              Kezdő
                            </span>
                          )}
                          {isLock && (
                            <span className="text-[9px] font-bold text-white bg-app-sky px-1.5 py-0.5 rounded-full shadow-md">
                              Zárolás
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Section>

              {/* Fotótárból való kiválasztás */}
              {photos.length > 0 && (
                <Section icon={Sparkles} title="Saját Fotók a Galériából">
                  <div className="p-3 flex gap-2 overflow-x-auto scrollbar-thin bg-card">
                    {photos.map((photoUrl, i) => (
                      <div
                        key={i}
                        onClick={() => setSelectedWpUrl(photoUrl)}
                        className={`relative shrink-0 w-20 h-32 rounded-lg border-2 overflow-hidden cursor-pointer hover:opacity-90 ${
                          selectedWpUrl === photoUrl ? "border-app-blue ring-2 ring-app-blue/50" : "border-border"
                        }`}
                      >
                        <img src={photoUrl} alt="Saját fotó" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Custom URL */}
              <Section icon={ExternalLink} title="Egyéni Kép URL Megadása">
                <div className="p-4 bg-card space-y-3">
                  <input
                    type="url"
                    placeholder="https://i.imgur.com/...jpg"
                    value={customWpUrl}
                    onChange={(e) => setCustomWpUrl(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-app-blue"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (customWpUrl) {
                          applyWallpaper("home", customWpUrl);
                          setCustomWpUrl("");
                        }
                      }}
                      className="py-2 bg-app-blue text-white text-[10px] font-bold rounded-xl active:scale-98 transition-all shadow-sm"
                    >
                      📱 Kezdőhöz
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (customWpUrl) {
                          applyWallpaper("lock", customWpUrl);
                          setCustomWpUrl("");
                        }
                      }}
                      className="py-2 bg-app-sky text-white text-[10px] font-bold rounded-xl active:scale-98 transition-all shadow-sm"
                    >
                      🔒 Zároláshoz
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (customWpUrl) {
                          applyWallpaper("both", customWpUrl);
                          setCustomWpUrl("");
                        }
                      }}
                      className="py-2 bg-emerald-600 text-white text-[10px] font-bold rounded-xl active:scale-98 transition-all shadow-sm"
                    >
                      📱🔒 Mindkettő
                    </button>
                  </div>
                </div>
              </Section>

              {/* Fényerő */}
              <Section icon={Moon} title="Kijelző Fényerő">
                <div className="p-4 bg-card space-y-2">
                  <div className="flex justify-between items-center text-[13px] font-semibold">
                    <span>Fényerőszint:</span>
                    <span className="text-app-blue font-bold">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-app-blue cursor-pointer"
                  />
                </div>
              </Section>
            </>
          )}

          {/* TAB 4: SECURITY */}
          {activeTab === "security" && (
            <>
              {/* PIN Kód szerkesztése */}
              <Section icon={Key} title="PIN Kód Beállítások">
                <div className="p-4 bg-card space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-foreground">Jelenlegi PIN Kód:</span>
                    <span className="font-bold text-app-blue bg-app-blue/10 px-2.5 py-1 rounded-lg">
                      {streamerMode ? "****" : pinCode}
                    </span>
                  </div>

                  {!editingPin ? (
                    <button
                      type="button"
                      onClick={() => setEditingPin(true)}
                      className="w-full py-2 rounded-xl bg-app-blue/10 text-app-blue text-xs font-bold hover:bg-app-blue/20 transition-all"
                    >
                      PIN Kód Módosítása
                    </button>
                  ) : (
                    <div className="space-y-2 pt-1 border-t border-border">
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="Új 4-jegyű PIN (pl. 4321)"
                        value={newPinInput}
                        onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ""))}
                        className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-app-blue"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (newPinInput.length === 4) {
                              setPinCode(newPinInput);
                              setEditingPin(false);
                              setNewPinInput("");
                              notify({
                                appId: "settings",
                                title: "PIN Kód megváltoztatva",
                                body: "Az új kód elmentve.",
                                tile: "bg-app-blue",
                              });
                            }
                          }}
                          className="flex-1 py-1.5 bg-app-blue text-white text-xs font-bold rounded-lg"
                        >
                          Mentés
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPin(false);
                            setNewPinInput("");
                          }}
                          className="px-3 py-1.5 bg-muted text-foreground text-xs font-semibold rounded-lg"
                        >
                          Mégse
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </Section>

              {/* Zárolási képernyő adatvédelem */}
              <Section icon={Bell} title="Zárolási Értesítési Adatvédelem">
                <Row
                  label="Mindig Látható (Always)"
                  hint="Lezárt képernyőn is megjelenik a teljes üzenet"
                  active={notificationPrivacy === "always"}
                  onClick={() => setNotificationPrivacy("always")}
                />
                <Row
                  label="Feloldáskor Rejtett (When Unlocked)"
                  hint="Lezárt képernyőn a tartalom rejtve marad"
                  active={notificationPrivacy === "when_unlocked"}
                  onClick={() => setNotificationPrivacy("when_unlocked")}
                />
                <Row
                  label="Soha (Never)"
                  hint="Lezárt képernyőn nem jelennek meg értesítések"
                  active={notificationPrivacy === "never"}
                  onClick={() => setNotificationPrivacy("never")}
                  last
                />
              </Section>

              {/* Zárolás gomb */}
              <Section icon={Lock} title="Azonnali Telefonzár">
                <Row label={t("lockPhone")} onClick={lock} last />
              </Section>
            </>
          )}

          {/* TAB 5: FIVEM SERVER INTEGRATION */}
          {activeTab === "fivem" && (
            <>
              {/* Status Banner */}
              <Section icon={Server} title="FiveM NUI Hálózati Állapot">
                <div className="p-4 bg-card space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${isFiveMConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                      <span className="text-xs font-bold text-foreground">
                        {isFiveMConnected ? "FiveM NUI Csatlakozva" : "Browser NUI Szimuláció Mód"}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {serverResourceName}
                    </span>
                  </div>

                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Ez a telefonos felület teljesen kompatibilis a FiveM `SendNUIMessage` és `fetchNui` (POST callback) csatornákkal.
                  </p>

                  {testStatus && (
                    <div className="p-2.5 bg-app-blue/10 border border-app-blue/20 rounded-xl text-[11px] font-medium text-app-blue">
                      {testStatus}
                    </div>
                  )}
                </div>
              </Section>

              {/* Nyitógomb keybind */}
              <Section icon={Key} title="Telefon Megnyitása (Keybind)">
                <div className="p-3 bg-card space-y-2">
                  <p className="text-[11px] text-muted-foreground">Válaszd ki a billentyűt a telefon elővételéhez:</p>
                  <div className="flex gap-2">
                    {KEYBINDS.map((kb) => (
                      <button
                        key={kb}
                        type="button"
                        onClick={() => setOpenKeybind(kb)}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                          openKeybind === kb
                            ? "bg-app-blue text-white border-app-blue shadow-sm"
                            : "bg-muted/40 border-border hover:bg-muted text-foreground"
                        }`}
                      >
                        {kb}
                      </button>
                    ))}
                  </div>
                </div>
              </Section>

              {/* FiveM Event Tester */}
              <Section icon={Zap} title="FiveM Server Callback Tesztelő">
                <div className="p-3 bg-card space-y-2">
                  <p className="text-[11px] text-muted-foreground">Kattints az események teszteléséhez:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleTestFiveMTrigger("phone:getPlayerData")}
                      className="p-2 text-left rounded-xl bg-muted/50 hover:bg-muted border border-border text-[11px] font-semibold active:scale-95 transition-all"
                    >
                      <span className="block font-bold text-foreground">1. PlayerData Fetch</span>
                      <span className="block text-[10px] text-muted-foreground">phone:getPlayerData</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTestFiveMTrigger("phone:sendSMS")}
                      className="p-2 text-left rounded-xl bg-muted/50 hover:bg-muted border border-border text-[11px] font-semibold active:scale-95 transition-all"
                    >
                      <span className="block font-bold text-foreground">2. SMS Trigger</span>
                      <span className="block text-[10px] text-muted-foreground">phone:sendSMS</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTestFiveMTrigger("phone:transferBank")}
                      className="p-2 text-left rounded-xl bg-muted/50 hover:bg-muted border border-border text-[11px] font-semibold active:scale-95 transition-all"
                    >
                      <span className="block font-bold text-foreground">3. Bank Utalás</span>
                      <span className="block text-[10px] text-muted-foreground">phone:transferBank</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTestFiveMTrigger("phone:callNumber")}
                      className="p-2 text-left rounded-xl bg-muted/50 hover:bg-muted border border-border text-[11px] font-semibold active:scale-95 transition-all"
                    >
                      <span className="block font-bold text-foreground">4. Hívás Indítása</span>
                      <span className="block text-[10px] text-muted-foreground">phone:callNumber</span>
                    </button>
                  </div>
                </div>
              </Section>

              {/* Export code for developers */}
              <Section icon={Code} title="FiveM Server Export Kód">
                <div className="p-3 bg-card space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-muted-foreground">server.lua Minta:</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard?.writeText) {
                          navigator.clipboard.writeText(fivemExportSnippet);
                        }
                        setExportCopied(true);
                        setTimeout(() => setExportCopied(false), 2000);
                      }}
                      className="flex items-center gap-1 text-[11px] font-bold text-app-blue bg-app-blue/10 px-2 py-1 rounded-lg hover:bg-app-blue/20"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{exportCopied ? "Másolva!" : "Kód Másolása"}</span>
                    </button>
                  </div>
                  <pre className="p-2.5 rounded-xl bg-black/90 text-emerald-400 text-[10px] font-mono overflow-x-auto scrollbar-thin leading-relaxed">
                    {fivemExportSnippet}
                  </pre>
                </div>
              </Section>
            </>
          )}
        </div>
      </div>
    </AppScreen>
  );
}

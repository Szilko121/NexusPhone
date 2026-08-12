import { useRef, useState } from "react";
import { Mic, ScanLine, Sun, MapPin, BadgeCheck } from "lucide-react";
import cityBg from "@/assets/city-bg.jpg";
import logo from "@/assets/nexus-logo.png";
import { AppIcon } from "./AppIcon";
import { StatusBar } from "./StatusBar";
import { PHONE_APPS, DOCK_APPS, paginate } from "@/phone/apps";
import { usePhone } from "@/phone/store";

export function HomeScreen({
  onOpen,
  onPullDown,
}: {
  onOpen?: ((id: string) => void) | undefined;
  onPullDown?: (() => void) | undefined;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const { t, notifications, wallpaper } = usePhone();
  const startY = useRef<number | null>(null);

  const badgeFor = (id: string) => notifications.filter((n) => n.appId === id).length;

  const filteredApps = PHONE_APPS.filter((app) =>
    t(app.labelKey).toLowerCase().includes(search.toLowerCase()) ||
    app.id.toLowerCase().includes(search.toLowerCase())
  );

  const pages = paginate(filteredApps);
  const totalDots = Math.max(pages.length, 1);

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden bg-background"
      onPointerDown={(e) => {
        startY.current = e.clientY;
      }}
      onPointerUp={(e) => {
        if (startY.current !== null && startY.current < 90 && e.clientY - startY.current > 40) {
          onPullDown?.();
        }
        startY.current = null;
      }}
    >
      <img
        src={wallpaper || cityBg}
        alt="Kezdőképernyő háttér"
        width={768}
        height={1024}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-background/70 to-background/95" />

      <StatusBar />

      {/* Fejléc */}
      <div className="relative z-10 flex flex-col items-center px-6 pt-4">
        <img src={logo} alt="Nexus State RP logó" width={512} height={512} className="h-16 w-16" />
        <h1 className="mt-1 text-[26px] font-extrabold tracking-tight text-foreground">NEXUS</h1>
        <p className="text-[12px] font-semibold tracking-[0.35em] text-app-blue">STATE RP</p>

        <p className="mt-3 text-[15px] text-foreground/80">{t("welcome")}</p>
        <p className="flex items-center gap-1.5 text-[21px] font-bold text-foreground">
          {t("citizen")} <BadgeCheck className="h-5 w-5 text-app-blue" />
        </p>
        <p className="mt-1 text-[12px] text-muted-foreground">{t("haveANiceDay")}</p>

        {/* Időjárás widget */}
        <div className="mt-4 flex items-center gap-4 rounded-full bg-glass px-5 py-2.5 shadow-[var(--shadow-icon)] backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Sun className="h-5 w-5 text-app-orange" />
            <div className="leading-tight">
              <p className="text-[16px] font-bold text-foreground">24°C</p>
              <p className="text-[11px] text-muted-foreground">{t("weatherSunny")}</p>
            </div>
          </div>
          <span className="h-7 w-px bg-border" />
          <div className="leading-tight">
            <p className="flex items-center gap-1 text-[11px] text-foreground/80">
              <MapPin className="h-3 w-3" /> {t("city")}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-app-green" /> {t("airGood")}
            </p>
          </div>
        </div>
      </div>

      {/* Kereső */}
      <div className="relative z-10 mt-5 px-5">
        <div className="flex items-center gap-3 rounded-full bg-card px-4 py-3 shadow-[var(--shadow-icon)]">
          <img src={logo} alt="" aria-hidden className="h-5 w-5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search")}
            className="flex-1 bg-transparent text-[14px] text-foreground focus:outline-none placeholder:text-muted-foreground"
          />
          <Mic className="h-5 w-5 text-app-blue" />
          <ScanLine className="h-5 w-5 text-app-green" />
        </div>
      </div>

      {/* Alkalmazás rács */}
      <div className="relative z-10 mt-5 flex-1 px-4">
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {pages[page]?.map((app) => (
            <AppIcon key={app.id} app={app} onOpen={onOpen} badge={badgeFor(app.id)} />
          ))}
        </div>
      </div>

      {/* Oldal pöttyök */}
      <div className="relative z-10 flex justify-center gap-2 pb-3">
        {Array.from({ length: totalDots }).map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i + 1}. oldal`}
            onClick={() => setPage(Math.min(i, pages.length - 1))}
            className={`h-2 w-2 rounded-full transition-colors ${
              i === page ? "bg-app-blue" : "bg-foreground/20"
            }`}
          />
        ))}
      </div>

      {/* Dock */}
      <div className="relative z-10 grid grid-cols-4 gap-x-2 px-4 pb-3">
        {DOCK_APPS.map((app) => (
          <AppIcon key={`dock-${app.id}`} app={app} onOpen={onOpen} badge={badgeFor(app.id)} />
        ))}
      </div>

      <div className="relative z-10 mx-auto mb-2 h-1.5 w-32 rounded-full bg-foreground/25" />
    </div>
  );
}
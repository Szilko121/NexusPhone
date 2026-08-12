import type { PhoneApp } from "@/phone/apps";
import { usePhone } from "@/phone/store";

export function AppIcon({
  app,
  onOpen,
  badge = 0,
}: {
  key?: string | number;
  app: PhoneApp;
  onOpen?: ((id: string) => void) | undefined;
  badge?: number;
}) {
  const Icon = app.icon;
  const { t } = usePhone();
  const label = t(app.labelKey);
  return (
    <button
      type="button"
      onClick={() => onOpen?.(app.id)}
      className="group flex w-full flex-col items-center gap-1.5 outline-none"
      aria-label={label}
    >
      <span className="relative">
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-[1.15rem] ${app.tile} shadow-[var(--shadow-icon)] ring-1 ring-inset ring-primary-foreground/15 transition-transform duration-200 active:scale-90`}
        >
          <Icon className={`h-7 w-7 ${app.iconClass ?? "text-foreground"}`} strokeWidth={2.1} />
          <span className="pointer-events-none absolute inset-0 rounded-[1.15rem] bg-[linear-gradient(160deg,oklch(1_0_0/28%),transparent_55%)]" />
        </span>
        {badge > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-app-red px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-background">
            {badge}
          </span>
        )}
      </span>
      <span className="text-[11px] font-medium leading-tight text-foreground/85">{label}</span>
    </button>
  );
}
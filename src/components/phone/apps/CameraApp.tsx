import { useState } from "react";
import { Camera, RefreshCw, Images, Zap } from "lucide-react";
import cityBg from "@/assets/city-bg.jpg";
import { usePhone } from "@/phone/store";
import { StatusBar } from "../StatusBar";

export function CameraApp({ onBack }: { onBack: () => void }) {
  const { t, photos, addPhoto, notify } = usePhone();
  const [selfie, setSelfie] = useState(false);
  const [flash, setFlash] = useState(false);
  const [showGallery, setShowGallery] = useState(false);

  const shoot = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 180);
    addPhoto(cityBg);
    notify({
      appId: "camera",
      title: t("camera"),
      body: t("photoTaken"),
      tile: "bg-gradient-to-br from-app-ink to-muted-foreground",
    });
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-phone-bezel">
      <StatusBar className="text-primary-foreground" />

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <img
          src={cityBg}
          alt={t("camera")}
          className={`h-full w-full object-cover ${selfie ? "scale-x-[-1]" : ""}`}
        />
        {flash && <div className="absolute inset-0 bg-card" />}
        {showGallery && (
          <div className="absolute inset-0 overflow-y-auto bg-background/95 p-3 backdrop-blur">
            <p className="mb-2 text-[15px] font-bold text-foreground">{t("gallery")}</p>
            {photos.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">{t("noPhotos")}</p>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {photos.map((p, i) => (
                  <img key={i} src={p} alt="" className="aspect-square rounded-lg object-cover" />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 bg-phone-bezel px-6 pb-3 pt-4">
        <p className="mb-3 text-center text-[12px] font-semibold uppercase tracking-widest text-app-orange">
          {selfie ? t("selfie") : t("photo")}
        </p>
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label={t("gallery")}
            onClick={() => setShowGallery((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground/15"
          >
            <Images className="h-5 w-5 text-primary-foreground" />
          </button>
          <button
            type="button"
            aria-label={t("takePhoto")}
            onClick={shoot}
            className="flex h-18 w-18 items-center justify-center rounded-full border-4 border-primary-foreground/80 p-1 active:scale-95"
            style={{ height: 72, width: 72 }}
          >
            <span className="block h-full w-full rounded-full bg-primary-foreground" />
          </button>
          <button
            type="button"
            aria-label="flip"
            onClick={() => setSelfie((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground/15"
          >
            <RefreshCw className="h-5 w-5 text-primary-foreground" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-center gap-6 text-primary-foreground/70">
          <Zap className="h-4 w-4" />
          <Camera className="h-4 w-4" />
          <button type="button" onClick={onBack} className="text-[12px] font-medium">
            {t("back")}
          </button>
        </div>
      </div>
      <div className="mx-auto mb-2 h-1.5 w-32 shrink-0 rounded-full bg-primary-foreground/50" />
    </div>
  );
}
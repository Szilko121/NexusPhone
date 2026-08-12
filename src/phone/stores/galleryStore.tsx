import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { INITIAL_PHOTOS } from "../data";
import { fetchNui, isFiveMEnv } from "@/lib/nui";

type GalleryContextType = {
  photos: string[];
  setPhotos: (photos: string[]) => void;
  addPhoto: (src: string) => void;
  deletePhoto: (src: string) => void;
};

const GalleryContext = createContext<GalleryContextType | null>(null);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotosState] = useState<string[]>(INITIAL_PHOTOS);

  const addPhoto = useCallback((src: string) => {
    setPhotosState((prev) => [src, ...prev]);

    if (isFiveMEnv()) {
      fetchNui("addPhoto", { src });
    }
  }, []);

  const deletePhoto = useCallback((src: string) => {
    setPhotosState((prev) => prev.filter((p) => p !== src));

    if (isFiveMEnv()) {
      fetchNui("deletePhoto", { src });
    }
  }, []);

  return (
    <GalleryContext.Provider
      value={{
        photos,
        setPhotos: setPhotosState,
        addPhoto,
        deletePhoto,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

export function useGalleryStore() {
  const ctx = useContext(GalleryContext);
  if (!ctx) throw new Error("useGalleryStore must be used inside <GalleryProvider>");
  return ctx;
}

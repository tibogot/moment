"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * The navbar menus' photos from the Studio (29 November 2026): "Nos
 * produits" resting photo (home document), the two in "À propos" (about
 * document). URLs resolved on the server; null keeps the built-in photo.
 */
export type NavPhotoUrls = {
  shop: string | null;
  aboutFirst: string | null;
  aboutSecond: string | null;
  /** The Événements menu (30 November 2026): the two pages' first photos. */
  events: string | null;
  coffee: string | null;
};

const NO_PHOTOS: NavPhotoUrls = {
  shop: null,
  aboutFirst: null,
  aboutSecond: null,
  events: null,
  coffee: null,
};

const NavPhotosContext = createContext<NavPhotoUrls>(NO_PHOTOS);

export function NavPhotosProvider({
  photos,
  children,
}: {
  photos: NavPhotoUrls;
  children: ReactNode;
}) {
  return (
    <NavPhotosContext.Provider value={photos}>
      {children}
    </NavPhotosContext.Provider>
  );
}

export function useNavPhotos() {
  return useContext(NavPhotosContext);
}

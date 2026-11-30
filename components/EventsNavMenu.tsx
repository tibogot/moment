"use client";

import { AboutNavMenu } from "@/components/AboutNavMenu";
import { useDictionary } from "@/components/LocaleProvider";
import { useNavPhotos } from "@/components/NavPhotosProvider";
import { eventsNav } from "@/lib/routes";

/**
 * What sits behind "Événements" in the bar's cell layout (30 November 2026,
 * version D of /v2/nav): the catering and events page and the Comptoir café,
 * with the first photo of each page from the Studio (the built-in ones while
 * empty). The About menu's shape — links over cells 1–10, two portraits —
 * so the three menus read as one family.
 */
export function EventsNavMenu({
  onNavigate,
  open,
}: {
  onNavigate?: () => void;
  open?: boolean;
}) {
  const dict = useDictionary();
  const photos = useNavPhotos();

  return (
    <AboutNavMenu
      onNavigate={onNavigate}
      open={open}
      label={dict.nav.events}
      links={eventsNav.map(({ key, href }) => ({
        key,
        href,
        label: dict.eventsNav[key],
      }))}
      photos={[
        photos.events ?? "/images/anita-austvika.jpg",
        photos.coffee ?? "/images/moment-coffee-counter.jpg",
      ]}
    />
  );
}

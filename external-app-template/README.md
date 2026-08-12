# Nexus Phone – külső alkalmazás template

Külön React projekt, amit önállóan buildelsz és a telefonba iframe-ként raksz be.

## Használat
1. `cd external-app-template && npm install`
2. Fejlesztés: `npm run dev`
3. Build: `npm run build`
4. Másold a `dist/` tartalmát ide: `fivem/nexus-phone/html/apps/<app-id>/`
5. Regisztráld a telefonban:
   - `src/phone/apps.tsx`: új sor `externalUrl: "/apps/<app-id>/index.html"`
   - `fivem/nexus-phone/config.lua`: `Config.Apps` új sor `external = true`

A telefon a `?lang=hu|en` query paraméterrel adja át az aktuális nyelvet.

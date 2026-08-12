# Nexus Phone (FiveM)

Moduláris telefon resource ESX, QBCore és Qbox támogatással. A NUI felület ennek a
Lovable projektnek a build-je (`src/components/phone` + `src/phone/apps.tsx`).

## Telepítés
1. Másold a `fivem/nexus-phone` mappát a `resources/[nexus]/nexus-phone` alá.
2. Buildeld a UI-t (`bun run build`) és másold a kimenetet a `nexus-phone/html/` mappába.
3. `ensure nexus-phone` a `server.cfg`-be.

## Framework
`Config.Framework = 'auto'` automatikusan felismeri: `qbx_core` → qbox, `qb-core` → qb,
`es_extended` → esx. Minden framework-specifikus hívás a `bridge/framework.lua`-ban van,
így új framework hozzáadásához csak ezt az egy fájlt kell bővíteni.

## Új alkalmazás hozzáadása (2 lépés)
1. `config.lua` → `Config.Apps` új sor: `{ id = 'sajat', label = 'Saját app', enabled = true }`
   (opcionálisan `job = 'police'` jogosultsághoz).
2. `src/phone/apps.tsx` → új objektum a `PHONE_APPS` tömbben (ugyanaz az `id`, ikon, csempeszín).

Eltávolítás: `enabled = false` vagy a sor törlése — semmi más kód nem módosul.

## Exportok
```lua
exports['nexus-phone']:OpenPhone()
exports['nexus-phone']:ClosePhone()
exports['nexus-phone']:IsOpen()
```
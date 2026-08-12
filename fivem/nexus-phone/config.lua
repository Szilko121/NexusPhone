Config = {}

-- Framework opciók: 'auto' | 'qbox' | 'qb' | 'esx' | 'standalone'
-- Qbox az elsődleges támogatott keretrendszer
Config.Framework = 'auto'

-- Inventory opciók: 'auto' | 'ox_inventory' | 'qb-inventory' | 'esx_inventory' | 'none'
Config.Inventory = 'auto'

-- Egyedi Telefon Item Mód
-- Ha true: Minden telefon item külön készülék saját phoneId-val, telefonszámmal és metadata-val.
--          Az adatok (kontaktok, SMS, hívások, képek, beállítások) a phoneId-hoz tartoznak.
--          Ha más játékos megkapja a telefont, az adatok rajta maradnak.
--          A Beállítások appban A FRAME VÁLTÁS TILTVA VAN (a leltárbeli készülék modellje számít).
-- Ha false: Egyetlen globális telefon játékosonként, a Beállítások appban A FRAME SZABADON VÁLTOZTATHATÓ.
Config.UniquePhoneItems = true

-- Telefonszám Formátum (Configból állítható, pl: '555-%04d' vagy '555-%06d')
Config.PhoneNumberFormat = '555-%04d'

-- Kell-e telefon item az inventoryban?
Config.RequireItem = false
Config.ItemName = 'phone'

-- Telefon megnyitása
Config.OpenCommand = 'phone'
Config.OpenKey = 'M'

-- Alapértelmezett telefon keret (ha a UniquePhoneItems = false)
-- 'iphone-15-pro' | 'iphone-16-pro-max' | 'samsung-s25' | 'samsung-s25-ultra' | 'pixel-9-pro'
Config.DefaultFrame = 'samsung-s25'

-- Támogatott telefon item modellek leképezése
Config.PhoneModels = {
    ['phone_iphone15'] = { frame = 'iphone-15-pro', name = 'iPhone 15 Pro', color = 'natural_titanium' },
    ['phone_iphone16'] = { frame = 'iphone-16-pro-max', name = 'iPhone 16 Pro Max', color = 'black_titanium' },
    ['phone_s25']      = { frame = 'samsung-s25', name = 'Samsung Galaxy S25', color = 'sparkling_navy' },
    ['phone_s25ultra'] = { frame = 'samsung-s25-ultra', name = 'Samsung Galaxy S25 Ultra', color = 'titanium_gray' },
    ['phone_pixel9']   = { frame = 'pixel-9-pro', name = 'Google Pixel 9 Pro', color = 'porcelain' },
    ['phone']          = { frame = 'samsung-s25', name = 'Nexus Phone', color = 'midnight' },
}

-- Nyelv
Config.Locale = 'hu'
Config.AllowLocaleChange = true

-- Zárképernyő
Config.LockOnOpen = true
Config.Pin = '1234'

-- Értesítések
Config.Notifications = true

-- Moduláris alkalmazások
Config.Apps = {
    { id = 'phone',     label = 'Hívások',      enabled = true },
    { id = 'messages',  label = 'Üzenetek',     enabled = true },
    { id = 'maps',      label = 'Térkép',       enabled = true },
    { id = 'bank',      label = 'Bank',         enabled = true },
    { id = 'jobs',      label = 'Munkák',       enabled = true },
    { id = 'garage',    label = 'Garázs',       enabled = true },
    { id = 'camera',    label = 'Kamera',       enabled = true },
    { id = 'sos',       label = 'Segélyhívás',  enabled = true },
    { id = 'news',      label = 'Hírek',        enabled = true },
    { id = 'calendar',  label = 'Naptár',       enabled = true },
    { id = 'wallet',    label = 'Tárca',        enabled = true },
    { id = 'settings',  label = 'Beállítások',  enabled = true },
}

Config.Dock = { 'phone', 'messages', 'camera', 'drawer' }

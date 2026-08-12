-- Moduláris Inventory Bridge Router (ox_inventory, qb-inventory, esx_inventory)

InventoryBridge = {}
InventoryBridge.Name = nil
InventoryBridge.Module = nil

local function detectInventory()
    if Config.Inventory and Config.Inventory ~= 'auto' then
        return Config.Inventory
    end
    if GetResourceState('ox_inventory') == 'started' then
        return 'ox_inventory'
    elseif GetResourceState('qb-inventory') == 'started' or GetResourceState('ps-inventory') == 'started' then
        return 'qb-inventory'
    elseif GetResourceState('esx_inventory') == 'started' or GetResourceState('qs-inventory') == 'started' then
        return 'esx_inventory'
    end
    return 'none'
end

InventoryBridge.Name = detectInventory()

if InventoryBridge.Name == 'ox_inventory' then
    InventoryBridge.Module = require('bridge.inventory.ox_inventory')
elseif InventoryBridge.Name == 'qb-inventory' then
    InventoryBridge.Module = require('bridge.inventory.qb_inventory')
elseif InventoryBridge.Name == 'esx_inventory' then
    InventoryBridge.Module = require('bridge.inventory.esx_inventory')
else
    InventoryBridge.Module = nil
end

--- Ellenőrzi, hogy a játékos rendelkezik-e a megadott tárggyal
function InventoryBridge.HasItem(src, itemName)
    if not Config.RequireItem then return true end
    if InventoryBridge.Module and InventoryBridge.Module.HasItem then
        return InventoryBridge.Module.HasItem(src, itemName)
    end
    return true
end

--- Lekéri a játékos leltárában lévő összes telefon tárgyat
function InventoryBridge.GetPhoneItems(src)
    if InventoryBridge.Module and InventoryBridge.Module.GetPhoneItems then
        return InventoryBridge.Module.GetPhoneItems(src)
    end
    return {}
end

--- Metadata frissítése egy adott tárgynál
function InventoryBridge.SetItemMetadata(src, slot, metadata)
    if InventoryBridge.Module and InventoryBridge.Module.SetItemMetadata then
        InventoryBridge.Module.SetItemMetadata(src, slot, metadata)
    end
end

--- Egyedi Telefon azonosító és adatok inicializálása ha még hiányzik
function InventoryBridge.EnsurePhoneMetadata(src, phoneItem)
    if not phoneItem then return nil end

    local meta = phoneItem.metadata or phoneItem.info or {}
    local updated = false

    if not meta.phoneId or meta.phoneId == '' then
        meta.phoneId = ('PH-%s-%04d'):format(os.date('%Y%m%d'), math.random(1000, 9999))
        updated = true
    end

    if not meta.phoneNumber or meta.phoneNumber == '' then
        if PhoneNumberManager and PhoneNumberManager.GenerateUniqueNumber then
            meta.phoneNumber = PhoneNumberManager.GenerateUniqueNumber()
        else
            meta.phoneNumber = ('555-%04d'):format(math.random(1000, 9999))
        end
        updated = true
    end

    local modelConfig = Config.PhoneModels[phoneItem.name]
    if modelConfig then
        if not meta.model then
            meta.model = modelConfig.frame
            updated = true
        end
        if not meta.color then
            meta.color = modelConfig.color
            updated = true
        end
    else
        if not meta.model then
            meta.model = Config.DefaultFrame
            updated = true
        end
        if not meta.color then
            meta.color = 'default'
            updated = true
        end
    end

    if updated and phoneItem.slot then
        InventoryBridge.SetItemMetadata(src, phoneItem.slot, meta)
    end

    phoneItem.metadata = meta
    return phoneItem
end

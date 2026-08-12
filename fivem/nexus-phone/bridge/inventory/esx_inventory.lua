-- ESX Inventory Bridge

local ESXInventory = {}

function ESXInventory.HasItem(src, itemName)
    if IsDuplicityVersion() then
        local E = exports['es_extended']:getSharedObject()
        local p = E and E.GetPlayerFromId(src)
        if not p then return false end
        local item = p.getInventoryItem(itemName)
        return item and item.count > 0
    end
    return true
end

function ESXInventory.GetPhoneItems(src)
    if not IsDuplicityVersion() then return {} end
    local E = exports['es_extended']:getSharedObject()
    local p = E and E.GetPlayerFromId(src)
    if not p then return {} end

    local phoneItems = {}
    local inventory = p.getInventory()
    for _, item in pairs(inventory or {}) do
        if item and item.name then
            local isPhone = item.name == Config.ItemName or Config.PhoneModels[item.name] ~= nil
            if isPhone and item.count > 0 then
                item.slot = item.name
                item.metadata = item.metadata or {}
                table.insert(phoneItems, item)
            end
        end
    end

    return phoneItems
end

function ESXInventory.SetItemMetadata(src, slot, metadata)
    -- Standard ESX item metadata handling if supported
end

return ESXInventory

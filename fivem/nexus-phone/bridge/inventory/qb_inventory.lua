-- qb-inventory Bridge

local QBInventory = {}

function QBInventory.HasItem(src, itemName)
    if IsDuplicityVersion() then
        local p = exports.qbx_core and exports.qbx_core:GetPlayer(src) or (exports['qb-core'] and exports['qb-core']:GetCoreObject().Functions.GetPlayer(src))
        if not p then return false end
        local item = p.Functions.GetItemByName(itemName)
        return item and item.amount > 0
    end
    return true
end

function QBInventory.GetPhoneItems(src)
    if not IsDuplicityVersion() then return {} end
    local p = exports.qbx_core and exports.qbx_core:GetPlayer(src) or (exports['qb-core'] and exports['qb-core']:GetCoreObject().Functions.GetPlayer(src))
    if not p or not p.PlayerData or not p.PlayerData.items then return {} end

    local phoneItems = {}
    for slot, item in pairs(p.PlayerData.items) do
        if item and item.name then
            local isPhone = item.name == Config.ItemName or Config.PhoneModels[item.name] ~= nil
            if isPhone then
                item.slot = slot
                item.info = item.info or item.metadata or {}
                item.metadata = item.info
                table.insert(phoneItems, item)
            end
        end
    end

    return phoneItems
end

function QBInventory.SetItemMetadata(src, slot, metadata)
    if IsDuplicityVersion() then
        local p = exports.qbx_core and exports.qbx_core:GetPlayer(src) or (exports['qb-core'] and exports['qb-core']:GetCoreObject().Functions.GetPlayer(src))
        if not p or not p.PlayerData or not p.PlayerData.items then return end
        if p.PlayerData.items[slot] then
            p.PlayerData.items[slot].info = metadata
            p.PlayerData.items[slot].metadata = metadata
            p.Functions.SetPlayerData('items', p.PlayerData.items)
        end
    end
end

return QBInventory

-- ox_inventory Bridge

local OXInventory = {}

function OXInventory.HasItem(src, itemName)
    if IsDuplicityVersion() then
        local count = exports.ox_inventory:GetItemCount(src, itemName)
        return count and count > 0
    else
        local count = exports.ox_inventory:Search('count', itemName)
        return count and count > 0
    end
end

function OXInventory.GetPhoneItems(src)
    if not IsDuplicityVersion() then return {} end
    local items = exports.ox_inventory:GetInventoryItems(src)
    if not items then return {} end

    local phoneItems = {}
    for slot, item in pairs(items) do
        if item and item.name then
            -- Check if item is registered as a phone model in Config
            local isPhone = item.name == Config.ItemName or Config.PhoneModels[item.name] ~= nil
            if isPhone then
                item.slot = slot
                item.metadata = item.metadata or {}
                table.insert(phoneItems, item)
            end
        end
    end

    return phoneItems
end

function OXInventory.SetItemMetadata(src, slot, metadata)
    if IsDuplicityVersion() then
        exports.ox_inventory:SetMetadata(src, slot, metadata)
    end
end

return OXInventory

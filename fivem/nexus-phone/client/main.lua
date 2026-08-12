local phoneOpen = false
local activePhoneItem = nil
local pendingPhoneData = nil

local function enabledApps()
    local list = {}
    for _, app in ipairs(Config.Apps) do
        if app.enabled then list[#list + 1] = app end
    end
    return list
end

function OpenPhone(phoneItem)
    if phoneOpen then return end
    phoneOpen = true
    activePhoneItem = phoneItem

    SetNuiFocus(true, true)

    local meta = phoneItem and phoneItem.metadata or nil

    SendNUIMessage({
        action = 'setVisible',
        visible = true,
        framework = Bridge.Name,
        apps = enabledApps(),
        dock = Config.Dock,
        player = Bridge.GetIdentity(),
        phoneMeta = meta,
    })

    -- Request full phone data (contacts, conversations, history, photos, settings) from server
    TriggerServerEvent('nexus-phone:server:getPhoneData', meta)
end

function ClosePhone()
    phoneOpen = false
    SetNuiFocus(false, false)
    SendNUIMessage({ action = 'setVisible', visible = false })
end

RegisterNetEvent('nexus-phone:client:allowOpen', function(phoneItem)
    OpenPhone(phoneItem)
end)

RegisterNetEvent('nexus-phone:client:receivePhoneData', function(data)
    pendingPhoneData = data
    SendNUIMessage({
        action = 'setPhoneData',
        payload = data,
    })
    SendNUIMessage({
        action = 'setContacts',
        payload = data.contacts or {},
    })
    SendNUIMessage({
        action = 'setConversations',
        payload = data.conversations or {},
    })
    SendNUIMessage({
        action = 'setCallHistory',
        payload = data.callHistory or {},
    })
    SendNUIMessage({
        action = 'setPhotos',
        payload = data.photos or {},
    })
    SendNUIMessage({
        action = 'setBankData',
        payload = data.bankData or {},
    })
end)

RegisterNUICallback('close', function(_, cb)
    ClosePhone()
    cb({ ok = true })
end)

RegisterNUICallback('getPhoneData', function(_, cb)
    local meta = activePhoneItem and activePhoneItem.metadata or nil
    local identity = Bridge.GetIdentity()

    cb({
        locale = Config.Locale,
        defaultFrame = (meta and meta.model) or Config.DefaultFrame,
        allowFrameChange = not Config.UniquePhoneItems,
        contacts = (pendingPhoneData and pendingPhoneData.contacts) or {},
        conversations = (pendingPhoneData and pendingPhoneData.conversations) or {},
        callHistory = (pendingPhoneData and pendingPhoneData.callHistory) or {},
        notifications = (pendingPhoneData and pendingPhoneData.notifications) or {},
        photos = (pendingPhoneData and pendingPhoneData.photos) or {},
        bankData = {
            balance = identity.bank or 0,
            cash = identity.cash or 0,
            accountNumber = identity.phoneNumber or ('HU-%08d'):format(GetPlayerServerId(PlayerId())),
            transactions = {}
        }
    })
end)

RegisterNUICallback('openApp', function(data, cb)
    TriggerEvent('nexus-phone:client:appOpened', data.id)
    cb({ ok = true })
end)

-- Contacts Callbacks
RegisterNUICallback('addContact', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:addContact', phoneId, data)
    cb({ ok = true })
end)

RegisterNUICallback('editContact', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:editContact', phoneId, data)
    cb({ ok = true })
end)

RegisterNUICallback('removeContact', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:deleteContact', phoneId, data.id)
    cb({ ok = true })
end)

RegisterNUICallback('toggleFavoriteContact', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:toggleFavoriteContact', phoneId, data.id)
    cb({ ok = true })
end)

RegisterNUICallback('blockNumber', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:blockNumber', phoneId, data.number)
    cb({ ok = true })
end)

RegisterNUICallback('unblockNumber', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:unblockNumber', phoneId, data.number)
    cb({ ok = true })
end)

-- Real-Time SMS Messaging Callbacks & Client Events
RegisterNUICallback('sendMessage', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    local myNumber = (activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneNumber) or Bridge.GetIdentity().phoneNumber or '555-0000'
    TriggerServerEvent('nexus-phone:server:sendMessage', phoneId, myNumber, data.targetNumbers or { data.number }, data.msgType, data.content, data.mediaUrl, data.replyToId)
    cb({ ok = true })
end)

RegisterNUICallback('markReadConversation', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:markReadConversation', data.id, phoneId)
    cb({ ok = true })
end)

RegisterNUICallback('addReaction', function(data, cb)
    local phoneId = activePhoneItem and activePhoneItem.metadata and activePhoneItem.metadata.phoneId or nil
    TriggerServerEvent('nexus-phone:server:addReaction', data.messageId, phoneId, data.emoji)
    cb({ ok = true })
end)

RegisterNetEvent('nexus-phone:client:receiveMessage', function(msgData)
    SendNUIMessage({
        action = 'receiveMessage',
        payload = msgData
    })
end)

-- Bank Money Transfer
RegisterNUICallback('transferMoney', function(data, cb)
    if data and data.targetNumber and data.amount then
        TriggerServerEvent('nexus-phone:server:transferMoney', data.targetNumber, data.amount)
    end
    cb({ ok = true })
end)

-- GPS Waypoint & Service Calls
RegisterNUICallback('setWaypoint', function(data, cb)
    if data and data.x and data.y then
        SetNewWaypoint(data.x + 0.0, data.y + 0.0)
    end
    cb({ ok = true })
end)

RegisterNUICallback('sendServiceCall', function(data, cb)
    local coords = GetEntityCoords(PlayerPedId())
    TriggerServerEvent('nexus-phone:server:sendServiceCall', data.service, data.message, coords)
    cb({ ok = true })
end)

RegisterNUICallback('showWalletCard', function(data, cb)
    TriggerServerEvent('nexus-phone:server:showWalletCard', data.id)
    cb({ ok = true })
end)

-- Command & Keybinding
RegisterCommand(Config.OpenCommand, function()
    TriggerServerEvent('nexus-phone:server:requestOpen')
end, false)

RegisterKeyMapping(Config.OpenCommand, 'Telefon megnyitása', 'keyboard', Config.OpenKey)

exports('OpenPhone', OpenPhone)
exports('ClosePhone', ClosePhone)
exports('IsOpen', function() return phoneOpen end)

-- Notifications
RegisterNetEvent('nexus-phone:client:notify', function(data)
    SendNUIMessage({ action = 'notification', payload = data })
end)

-- Lock
RegisterNUICallback('lock', function(_, cb)
    SendNUIMessage({ action = 'lock' })
    cb({ ok = true })
end)

-- Config
RegisterNUICallback('getConfig', function(_, cb)
    cb({
        locale = Config.Locale,
        allowLocaleChange = Config.AllowLocaleChange,
        defaultFrame = Config.DefaultFrame,
        allowFrameChange = not Config.UniquePhoneItems,
        lockOnOpen = Config.LockOnOpen,
        pin = Config.Pin,
        apps = Config.Apps,
    })
end)

exports('Notify', function(data) SendNUIMessage({ action = 'notification', payload = data }) end)

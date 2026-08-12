-- Server Main Controller (Qbox / QBCore / ESX / Standalone + Inventory Bridges)

RegisterNetEvent('nexus-phone:server:requestOpen', function()
    local src = source
    local phoneItem = nil

    if Config.RequireItem or Config.UniquePhoneItems then
        local phones = InventoryBridge.GetPhoneItems(src)
        if #phones > 0 then
            phoneItem = phones[1]
        else
            if Config.RequireItem then
                Bridge.Notify(src, 'Nincs nálad telefon!', 'error')
                return
            end
        end
    end

    if phoneItem then
        phoneItem = InventoryBridge.EnsurePhoneMetadata(src, phoneItem)
    end

    TriggerClientEvent('nexus-phone:client:allowOpen', src, phoneItem)
end)

-- Fetch player data & phone item data for NUI
RegisterNetEvent('nexus-phone:server:getPhoneData', function(phoneMeta)
    local src = source
    local identity = Bridge.GetIdentity(src)
    local phoneId = phoneMeta and phoneMeta.phoneId or nil
    local phoneNumber = (phoneMeta and phoneMeta.phoneNumber) or identity.phoneNumber

    -- Ensure DB row exists
    if phoneId then
        PhoneStorage.EnsurePhoneRow(phoneId, identity.name, phoneNumber, phoneMeta and phoneMeta.model, phoneMeta and phoneMeta.color)
    end

    local allowFrameChange = not Config.UniquePhoneItems
    local defaultFrame = (phoneMeta and phoneMeta.model) or Config.DefaultFrame

    local storageData = PhoneStorage.GetPhoneData(src, phoneId)

    local response = {
        locale = Config.Locale,
        allowLocaleChange = Config.AllowLocaleChange,
        defaultFrame = defaultFrame,
        allowFrameChange = allowFrameChange,
        contacts = storageData.contacts or {},
        conversations = storageData.conversations or {},
        callHistory = storageData.callHistory or {},
        notifications = storageData.notifications or {},
        photos = storageData.photos or {},
        bankData = {
            balance = identity.bank or 0,
            cash = identity.cash or 0,
            accountNumber = phoneNumber or ('HU-%08d'):format(src + 10000),
            transactions = {
                { id = '1', title = 'Készpénz felvétel', amount = -250, date = 'Tegnap', type = 'expense' },
                { id = '2', title = 'Fizetés jóváírás', amount = identity.job and (identity.job.grade * 150 + 500) or 850, date = 'Ma', type = 'income' },
            }
        }
    }

    TriggerClientEvent('nexus-phone:client:receivePhoneData', src, response)
end)

-- Contacts Handlers
RegisterNetEvent('nexus-phone:server:addContact', function(phoneId, contactData)
    local src = source
    if phoneId and contactData then
        local id = PhoneStorage.AddContact(phoneId, contactData)
        Bridge.Notify(src, 'Kontakt sikeresen hozzáadva!', 'success')
    end
end)

RegisterNetEvent('nexus-phone:server:editContact', function(phoneId, contactData)
    local src = source
    if phoneId and contactData then
        PhoneStorage.EditContact(phoneId, contactData)
        Bridge.Notify(src, 'Kontakt frissítve!', 'success')
    end
end)

RegisterNetEvent('nexus-phone:server:deleteContact', function(phoneId, contactId)
    local src = source
    if phoneId and contactId then
        PhoneStorage.DeleteContact(phoneId, contactId)
        Bridge.Notify(src, 'Kontakt törölve!', 'info')
    end
end)

RegisterNetEvent('nexus-phone:server:toggleFavoriteContact', function(phoneId, contactId)
    if phoneId and contactId then
        PhoneStorage.ToggleFavorite(phoneId, contactId)
    end
end)

RegisterNetEvent('nexus-phone:server:blockNumber', function(phoneId, number)
    local src = source
    if phoneId and number then
        PhoneStorage.BlockNumber(phoneId, number)
        Bridge.Notify(src, 'Telefonszám letiltva: ' .. number, 'warning')
    end
end)

RegisterNetEvent('nexus-phone:server:unblockNumber', function(phoneId, number)
    local src = source
    if phoneId and number then
        PhoneStorage.UnblockNumber(phoneId, number)
        Bridge.Notify(src, 'Telefonszám feloldva!', 'info')
    end
end)

-- Real Server-Side SMS Messaging (Online & Offline Support)
RegisterNetEvent('nexus-phone:server:sendMessage', function(phoneId, senderNumber, targetNumbers, msgType, content, mediaUrl, replyToId)
    local src = source
    if not senderNumber or not targetNumbers or #targetNumbers == 0 then return end

    -- Send message and store in DB
    local msgData = PhoneStorage.SendMessage(phoneId, senderNumber, targetNumbers, msgType, content, mediaUrl, replyToId)

    if not msgData then return end

    -- Deliver to online recipients in real-time
    for _, targetNum in ipairs(targetNumbers) do
        local targetPhone = PhoneNumberManager.GetPhoneByNumber(targetNum)
        if targetPhone and targetPhone.source then
            local targetSrc = targetPhone.source
            TriggerClientEvent('nexus-phone:client:receiveMessage', targetSrc, msgData)

            -- Send push notification if recipient is online
            TriggerClientEvent('nexus-phone:client:notify', targetSrc, {
                appId = 'messages',
                title = 'Új üzenet tőle: ' .. senderNumber,
                body = content or 'Médiaüzenet érkezett'
            })
        end
    end
end)

RegisterNetEvent('nexus-phone:server:markReadConversation', function(convId, phoneId)
    if convId and phoneId then
        PhoneStorage.MarkRead(convId, phoneId)
    end
end)

RegisterNetEvent('nexus-phone:server:addReaction', function(messageId, phoneId, emoji)
    if messageId and phoneId and emoji then
        PhoneStorage.AddReaction(messageId, phoneId, emoji)
    end
end)

-- Bank Money Transfer
RegisterNetEvent('nexus-phone:server:transferMoney', function(targetNumber, amount)
    local src = source
    amount = tonumber(amount)
    if not amount or amount <= 0 then
        Bridge.Notify(src, 'Érvénytelen összeget adott meg!', 'error')
        return
    end

    local identity = Bridge.GetIdentity(src)
    if identity.bank < amount then
        Bridge.Notify(src, 'Nincs elegendő fedezet a számláján!', 'error')
        return
    end

    local success = Bridge.RemoveBankMoney(src, amount)
    if success then
        Bridge.AddBankMoneyByNumber(targetNumber, amount)
        Bridge.Notify(src, ('Sikeres utalás: $%s'):format(amount), 'success')

        TriggerClientEvent('nexus-phone:client:notify', src, {
            appId = 'bank',
            title = 'Maze Bank',
            body = ('Sikeres utalás: $%s a(z) %s számra'):format(amount, targetNumber)
        })
    else
        Bridge.Notify(src, 'Az utalás meghiúsult!', 'error')
    end
end)

-- Global Notify Export
local function Notify(src, data)
    if not Config.Notifications then return end
    TriggerClientEvent('nexus-phone:client:notify', src, data)
end

exports('Notify', Notify)

RegisterNetEvent('nexus-phone:server:notify', function(target, data)
    Notify(target, data)
end)

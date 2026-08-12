-- Standalone Framework Bridge

local StandaloneBridge = {}

function StandaloneBridge.GetPlayer(src)
    return { id = src, name = GetPlayerName(src) }
end

function StandaloneBridge.GetIdentity(src)
    local name = GetPlayerName(src) or 'Játékos'
    return {
        name = name,
        firstname = name,
        lastname = '',
        phoneNumber = ('555-%04d'):format(src + 1000),
        job = { name = 'unemployed', label = 'Civil', grade = 0, gradeLabel = 'Civil' },
        cash = 500,
        bank = 10000,
    }
end

function StandaloneBridge.Notify(src, msg, msgType)
    if IsDuplicityVersion() then
        TriggerClientEvent('chat:addMessage', src, { args = { '[Nexus Phone]', msg } })
    else
        SetNotificationTextEntry('STRING')
        AddTextComponentString(msg)
        DrawNotification(false, false)
    end
end

function StandaloneBridge.RemoveBankMoney(src, amount)
    return true
end

function StandaloneBridge.AddBankMoneyByNumber(phoneNumber, amount)
    return true
end

return StandaloneBridge

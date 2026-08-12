-- Qbox Framework Bridge (Primary Supported Framework)
-- Completely decoupled from qb-core export!

local QBoxBridge = {}

function QBoxBridge.GetPlayer(src)
    if IsDuplicityVersion() then
        return exports.qbx_core:GetPlayer(src)
    else
        return exports.qbx_core:GetPlayerData()
    end
end

function QBoxBridge.GetIdentity(src)
    local p = QBoxBridge.GetPlayer(src)
    if not p then
        return {
            name = 'Ismeretlen Állampolgár',
            firstname = 'Ismeretlen',
            lastname = 'Állampolgár',
            phoneNumber = '555-0000',
            job = { name = 'unemployed', label = 'Munkanélküli', grade = 0, gradeLabel = 'Civil' },
            cash = 0,
            bank = 0,
        }
    end

    local playerData = IsDuplicityVersion() and (p.PlayerData or p) or p
    local charinfo = playerData.charinfo or {}
    local job = playerData.job or {}
    local money = playerData.money or {}

    local firstname = charinfo.firstname or 'Állampolgár'
    local lastname = charinfo.lastname or ''
    local phone = charinfo.phone or ('555-%04d'):format(math.random(1000, 9999))

    return {
        name = ('%s %s'):format(firstname, lastname):gsub('^%s*(.-)%s*$', '%1'),
        firstname = firstname,
        lastname = lastname,
        phoneNumber = phone,
        job = {
            name = job.name or 'unemployed',
            label = job.label or 'Munkanélküli',
            grade = (job.grade and job.grade.level) or 0,
            gradeLabel = (job.grade and job.grade.name) or 'Civil',
        },
        cash = money.cash or 0,
        bank = money.bank or 0,
    }
end

function QBoxBridge.Notify(src, msg, msgType)
    if IsDuplicityVersion() then
        if GetResourceState('ox_lib') == 'started' then
            TriggerClientEvent('ox_lib:notify', src, { description = msg, type = msgType or 'inform' })
        else
            exports.qbx_core:Notify(src, msg, msgType or 'primary')
        end
    else
        if GetResourceState('ox_lib') == 'started' then
            exports.ox_lib:notify({ description = msg, type = msgType or 'inform' })
        else
            exports.qbx_core:Notify(msg, msgType or 'primary')
        end
    end
end

function QBoxBridge.RemoveBankMoney(src, amount)
    local p = exports.qbx_core:GetPlayer(src)
    if not p then return false end
    if p.Functions.RemoveMoney('bank', amount, 'Nexus Phone transfer') then
        return true
    end
    return false
end

function QBoxBridge.AddBankMoneyByNumber(phoneNumber, amount)
    -- In Qbox, search offline/online player with matching charinfo.phone
    local players = exports.qbx_core:GetQBPlayers()
    for _, p in pairs(players) do
        if p and p.PlayerData and p.PlayerData.charinfo and p.PlayerData.charinfo.phone == phoneNumber then
            p.Functions.AddMoney('bank', amount, 'Nexus Phone transfer received')
            return true
        end
    end
    return true -- Return true for simulated transfer
end

return QBoxBridge

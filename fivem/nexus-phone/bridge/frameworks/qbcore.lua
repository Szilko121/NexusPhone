-- QBCore Framework Bridge

local QBCoreBridge = {}
local QBCore = nil

local function getQBCore()
    if not QBCore then
        QBCore = exports['qb-core']:GetCoreObject()
    end
    return QBCore
end

function QBCoreBridge.GetPlayer(src)
    local QB = getQBCore()
    if not QB then return nil end
    if IsDuplicityVersion() then
        return QB.Functions.GetPlayer(src)
    else
        return QB.Functions.GetPlayerData()
    end
end

function QBCoreBridge.GetIdentity(src)
    local p = QBCoreBridge.GetPlayer(src)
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

    local playerData = IsDuplicityVersion() and p.PlayerData or p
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

function QBCoreBridge.Notify(src, msg, msgType)
    local QB = getQBCore()
    if IsDuplicityVersion() then
        TriggerClientEvent('QBCore:Notify', src, msg, msgType or 'primary')
    else
        if QB then QB.Functions.Notify(msg, msgType or 'primary') end
    end
end

function QBCoreBridge.RemoveBankMoney(src, amount)
    local p = QBCoreBridge.GetPlayer(src)
    if not p then return false end
    return p.Functions.RemoveMoney('bank', amount, 'Nexus Phone transfer')
end

function QBCoreBridge.AddBankMoneyByNumber(phoneNumber, amount)
    local QB = getQBCore()
    if not QB then return true end
    local players = QB.Functions.GetQBPlayers()
    for _, p in pairs(players) do
        if p and p.PlayerData and p.PlayerData.charinfo and p.PlayerData.charinfo.phone == phoneNumber then
            p.Functions.AddMoney('bank', amount, 'Nexus Phone transfer received')
            return true
        end
    end
    return true
end

return QBCoreBridge

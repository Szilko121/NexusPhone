-- ESX Framework Bridge

local ESXBridge = {}
local ESX = nil

local function getESX()
    if not ESX then
        ESX = exports['es_extended']:getSharedObject()
    end
    return ESX
end

function ESXBridge.GetPlayer(src)
    local E = getESX()
    if not E then return nil end
    if IsDuplicityVersion() then
        return E.GetPlayerFromId(src)
    else
        return E.GetPlayerData()
    end
end

function ESXBridge.GetIdentity(src)
    local p = ESXBridge.GetPlayer(src)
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

    local firstname = IsDuplicityVersion() and (p.get and p.get('firstName') or p.firstName) or (p.firstName or 'Állampolgár')
    local lastname = IsDuplicityVersion() and (p.get and p.get('lastName') or p.lastName) or (p.lastName or '')
    local phone = IsDuplicityVersion() and (p.get and p.get('phoneNumber') or p.phoneNumber) or '555-0192'

    local job = p.job or { name = 'unemployed', label = 'Munkanélküli', grade = 0, grade_label = 'Civil' }
    local cash = 0
    local bank = 0

    if IsDuplicityVersion() then
        local moneyAcc = p.getAccount('money')
        local bankAcc = p.getAccount('bank')
        cash = moneyAcc and moneyAcc.money or 0
        bank = bankAcc and bankAcc.money or 0
    end

    return {
        name = ('%s %s'):format(firstname or '', lastname or ''):gsub('^%s*(.-)%s*$', '%1'),
        firstname = firstname or 'Állampolgár',
        lastname = lastname or '',
        phoneNumber = phone or '555-0192',
        job = {
            name = job.name or 'unemployed',
            label = job.label or 'Munkanélküli',
            grade = job.grade or 0,
            gradeLabel = job.grade_label or 'Civil',
        },
        cash = cash,
        bank = bank,
    }
end

function ESXBridge.Notify(src, msg, msgType)
    if IsDuplicityVersion() then
        TriggerClientEvent('esx:showNotification', src, msg)
    else
        local E = getESX()
        if E then E.ShowNotification(msg) end
    end
end

function ESXBridge.RemoveBankMoney(src, amount)
    local p = ESXBridge.GetPlayer(src)
    if not p then return false end
    local bankAcc = p.getAccount('bank')
    if bankAcc and bankAcc.money >= amount then
        p.removeAccountMoney('bank', amount)
        return true
    end
    return false
end

function ESXBridge.AddBankMoneyByNumber(phoneNumber, amount)
    local E = getESX()
    if not E then return true end
    local players = E.GetExtendedPlayers()
    for _, p in pairs(players) do
        local phone = p.get and p.get('phoneNumber')
        if phone == phoneNumber then
            p.addAccountMoney('bank', amount)
            return true
        end
    end
    return true
end

return ESXBridge

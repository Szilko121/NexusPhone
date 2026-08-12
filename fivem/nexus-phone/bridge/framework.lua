-- Moduláris Framework Bridge Loader (Qbox, QBCore, ESX, Standalone)

Bridge = {}
Bridge.Name = nil
Bridge.Module = nil

local function detectFramework()
    if Config.Framework and Config.Framework ~= 'auto' then
        return Config.Framework
    end
    if GetResourceState('qbx_core') == 'started' then
        return 'qbox'
    elseif GetResourceState('qb-core') == 'started' then
        return 'qb'
    elseif GetResourceState('es_extended') == 'started' then
        return 'esx'
    end
    return 'standalone'
end

Bridge.Name = detectFramework()

-- Dynamic module loading based on detected or configured framework
if Bridge.Name == 'qbox' then
    Bridge.Module = require('bridge.frameworks.qbox')
elseif Bridge.Name == 'qb' then
    Bridge.Module = require('bridge.frameworks.qbcore')
elseif Bridge.Name == 'esx' then
    Bridge.Module = require('bridge.frameworks.esx')
else
    Bridge.Module = require('bridge.frameworks.standalone')
end

--- Játékos objektum lekérése
function Bridge.GetPlayer(src)
    if Bridge.Module and Bridge.Module.GetPlayer then
        return Bridge.Module.GetPlayer(src)
    end
    return nil
end

--- Játékos azonosító, név, munkakör, pénz lekérése
function Bridge.GetIdentity(src)
    if Bridge.Module and Bridge.Module.GetIdentity then
        return Bridge.Module.GetIdentity(src)
    end
    return {
        name = 'Ismeretlen Játékos',
        firstname = 'Ismeretlen',
        lastname = '',
        phoneNumber = '555-0000',
        job = { name = 'unemployed', label = 'Civil', grade = 0, gradeLabel = 'Civil' },
        cash = 0,
        bank = 0,
    }
end

--- Értesítés küldése
function Bridge.Notify(src, msg, msgType)
    if Bridge.Module and Bridge.Module.Notify then
        Bridge.Module.Notify(src, msg, msgType)
    end
end

--- Banki egyenleg levonása
function Bridge.RemoveBankMoney(src, amount)
    if Bridge.Module and Bridge.Module.RemoveBankMoney then
        return Bridge.Module.RemoveBankMoney(src, amount)
    end
    return true
end

--- Banki jóváírás telefonszám alapján
function Bridge.AddBankMoneyByNumber(phoneNumber, amount)
    if Bridge.Module and Bridge.Module.AddBankMoneyByNumber then
        return Bridge.Module.AddBankMoneyByNumber(phoneNumber, amount)
    end
    return true
end

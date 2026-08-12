-- Telefonszám Kezelő Modul
-- Egyedi telefonszám generálás, adatbázis ellenőrzés és exportok

PhoneNumberManager = {}

--- Egyedi telefonszám generálása adatbázis duplikáció ellenőrzéssel
function PhoneNumberManager.GenerateUniqueNumber()
    local formatStr = Config.PhoneNumberFormat or '555-%04d'
    local number = ''
    local isUnique = false
    local attempts = 0

    while not isUnique and attempts < 100 do
        attempts = attempts + 1
        local randomNum = math.random(1000, 9999)
        number = string.format(formatStr, randomNum)

        if MySQL then
            local exists = MySQL.scalar.await('SELECT phone_number FROM nexus_phones WHERE phone_number = ?', { number })
            if not exists then
                isUnique = true
            end
        else
            isUnique = true
        end
    end

    return number
end

--- Játékos/Telefon megkeresése telefonszám alapján
function PhoneNumberManager.GetPhoneByNumber(phoneNumber)
    if not phoneNumber or phoneNumber == '' then return nil end

    if MySQL then
        local result = MySQL.single.await('SELECT * FROM nexus_phones WHERE phone_number = ?', { phoneNumber })
        if result then return result end
    end

    -- Online játékosok ellenőrzése
    local players = GetPlayers()
    for _, srcStr in ipairs(players) do
        local src = tonumber(srcStr)
        local identity = Bridge.GetIdentity(src)
        if identity and identity.phoneNumber == phoneNumber then
            return {
                phone_id = 'online_' .. src,
                owner = tostring(src),
                phone_number = phoneNumber,
                source = src
            }
        end
    end

    return nil
end

--- Telefon adatok lekérése phoneId alapján
function PhoneNumberManager.GetPhoneById(phoneId)
    if not phoneId or phoneId == '' then return nil end

    if MySQL then
        local result = MySQL.single.await('SELECT * FROM nexus_phones WHERE phone_id = ?', { phoneId })
        if result then return result end
    end

    return nil
end

--- Telefonszám lekérése (src vagy phoneId alapján)
function PhoneNumberManager.GetPhoneNumber(target)
    if type(target) == 'number' then
        local identity = Bridge.GetIdentity(target)
        if identity and identity.phoneNumber then
            return identity.phoneNumber
        end
    elseif type(target) == 'string' then
        local phoneData = PhoneNumberManager.GetPhoneById(target)
        if phoneData and phoneData.phone_number then
            return phoneData.phone_number
        end
    end
    return nil
end

-- Exportok definiálása
exports('GetPhoneNumber', function(target)
    return PhoneNumberManager.GetPhoneNumber(target)
end)

exports('GetPhoneByNumber', function(phoneNumber)
    return PhoneNumberManager.GetPhoneByNumber(phoneNumber)
end)

exports('GetPhoneById', function(phoneId)
    return PhoneNumberManager.GetPhoneById(phoneId)
end)

exports('GenerateUniquePhoneNumber', function()
    return PhoneNumberManager.GenerateUniqueNumber()
end)

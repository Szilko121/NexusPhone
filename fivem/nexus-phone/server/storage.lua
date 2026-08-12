-- Nexus Phone Database Storage Manager
-- Powered by oxmysql with in-memory fallback for offline/test mode

PhoneStorage = {}
local memoryStore = {}

local function getPhoneStorageKey(src, phoneId)
    if Config.UniquePhoneItems and phoneId and phoneId ~= '' then
        return phoneId
    end
    local p = Bridge.GetPlayer(src)
    if not p then return 'player_default_' .. tostring(src) end
    if p.PlayerData and p.PlayerData.citizenid then
        return p.PlayerData.citizenid
    elseif p.identifier then
        return p.identifier
    end
    return 'player_' .. tostring(src)
end

--- Ensures a phone row exists in nexus_phones
function PhoneStorage.EnsurePhoneRow(phoneId, owner, phoneNumber, model, color)
    if not phoneId or phoneId == '' then return end
    if MySQL then
        MySQL.insert.await([[
            INSERT INTO nexus_phones (phone_id, owner, phone_number, model, color)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE owner = VALUES(owner), model = VALUES(model), color = VALUES(color)
        ]], { phoneId, owner or 'system', phoneNumber or '555-0000', model or Config.DefaultFrame, color or 'default' })
    end
end

--- Fetches full phone initial state for NUI
function PhoneStorage.GetPhoneData(src, phoneId)
    local key = getPhoneStorageKey(src, phoneId)

    if MySQL then
        local contacts = MySQL.query.await('SELECT id, name, number, avatar, note, favorite, blocked FROM contacts WHERE phone_id = ? ORDER BY name ASC', { key }) or {}
        local conversations = PhoneStorage.GetConversations(key) or {}
        local calls = MySQL.query.await('SELECT id, target_number AS number, target_name AS name, call_type AS direction, duration, DATE_FORMAT(created_at, "%H:%i") AS time FROM calls WHERE phone_id = ? ORDER BY created_at DESC LIMIT 50', { key }) or {}
        local photos = MySQL.query.await('SELECT id, image_url AS url, DATE_FORMAT(created_at, "%Y-%m-%d %H:%i") AS date FROM gallery WHERE phone_id = ? ORDER BY created_at DESC', { key }) or {}
        local notifications = MySQL.query.await('SELECT id, app_id AS appId, title, body, DATE_FORMAT(created_at, "%H:%i") AS time FROM notifications WHERE phone_id = ? ORDER BY created_at DESC LIMIT 20', { key }) or {}
        local settings = MySQL.single.await('SELECT locale, frame, dark_mode AS dark FROM settings WHERE phone_id = ?', { key })

        -- Convert database boolean fields
        for _, c in ipairs(contacts) do
            c.id = tostring(c.id)
            c.favorite = c.favorite == 1
            c.blocked = c.blocked == 1
        end

        for _, cl in ipairs(calls) do
            cl.id = tostring(cl.id)
            cl.missed = cl.direction == 'missed'
        end

        return {
            contacts = contacts,
            conversations = conversations,
            callHistory = calls,
            photos = photos,
            notifications = notifications,
            settings = settings or { locale = Config.Locale, frame = Config.DefaultFrame, dark = true }
        }
    end

    -- In-memory store fallback
    if not memoryStore[key] then
        memoryStore[key] = {
            contacts = {},
            conversations = {},
            callHistory = {},
            notifications = {},
            photos = {},
            settings = { locale = Config.Locale, frame = Config.DefaultFrame }
        }
    end
    return memoryStore[key]
end

--- Contact Operations
function PhoneStorage.GetContacts(phoneId)
    if MySQL then
        local contacts = MySQL.query.await('SELECT id, name, number, avatar, note, favorite, blocked FROM contacts WHERE phone_id = ? ORDER BY name ASC', { phoneId }) or {}
        for _, c in ipairs(contacts) do
            c.id = tostring(c.id)
            c.favorite = c.favorite == 1
            c.blocked = c.blocked == 1
        end
        return contacts
    end
    return memoryStore[phoneId] and memoryStore[phoneId].contacts or {}
end

function PhoneStorage.AddContact(phoneId, data)
    if MySQL then
        local insertId = MySQL.insert.await('INSERT INTO contacts (phone_id, name, number, avatar, note, favorite) VALUES (?, ?, ?, ?, ?, ?)', {
            phoneId, data.name, data.number, data.avatar or nil, data.note or nil, data.favorite and 1 or 0
        })
        return tostring(insertId)
    end
    return tostring(math.random(1000, 9999))
end

function PhoneStorage.EditContact(phoneId, data)
    if MySQL and data.id then
        MySQL.update.await('UPDATE contacts SET name = ?, number = ?, avatar = ?, note = ?, favorite = ? WHERE id = ? AND phone_id = ?', {
            data.name, data.number, data.avatar or nil, data.note or nil, data.favorite and 1 or 0, tonumber(data.id), phoneId
        })
    end
end

function PhoneStorage.DeleteContact(phoneId, contactId)
    if MySQL and contactId then
        MySQL.query.await('DELETE FROM contacts WHERE id = ? AND phone_id = ?', { tonumber(contactId), phoneId })
    end
end

function PhoneStorage.ToggleFavorite(phoneId, contactId)
    if MySQL and contactId then
        MySQL.query.await('UPDATE contacts SET favorite = NOT favorite WHERE id = ? AND phone_id = ?', { tonumber(contactId), phoneId })
    end
end

function PhoneStorage.BlockNumber(phoneId, number)
    if MySQL and number then
        MySQL.insert.await('INSERT IGNORE INTO blocked_numbers (phone_id, number) VALUES (?, ?)', { phoneId, number })
        MySQL.query.await('UPDATE contacts SET blocked = 1 WHERE phone_id = ? AND number = ?', { phoneId, number })
    end
end

function PhoneStorage.UnblockNumber(phoneId, number)
    if MySQL and number then
        MySQL.query.await('DELETE FROM blocked_numbers WHERE phone_id = ? AND number = ?', { phoneId, number })
        MySQL.query.await('UPDATE contacts SET blocked = 0 WHERE phone_id = ? AND number = ?', { phoneId, number })
    end
end

--- Conversations & Messages Operations (with Pagination)
function PhoneStorage.GetConversations(phoneId)
    if not MySQL then return {} end

    local rows = MySQL.query.await([[
        SELECT cm.conv_id, cm.unread_count, c.is_group, c.group_name, c.group_avatar, c.last_message, c.updated_at
        FROM conversation_members cm
        JOIN conversations c ON cm.conv_id = c.conv_id
        WHERE cm.phone_id = ? OR cm.phone_number = (SELECT phone_number FROM nexus_phones WHERE phone_id = ? LIMIT 1)
        ORDER BY c.updated_at DESC
    ]], { phoneId, phoneId }) or {}

    local conversations = {}
    for _, r in ipairs(rows) do
        -- Get member details
        local members = MySQL.query.await('SELECT phone_number, phone_id FROM conversation_members WHERE conv_id = ?', { r.conv_id }) or {}
        local otherNumber = r.group_name or (members[1] and members[1].phone_number ~= phoneId and members[1].phone_number or (members[2] and members[2].phone_number or 'Unknwon'))

        -- Fetch recent 20 messages for pagination
        local messages = PhoneStorage.GetMessages(r.conv_id, 20, 0)

        table.insert(conversations, {
            id = r.conv_id,
            convId = r.conv_id,
            name = r.group_name or otherNumber,
            number = otherNumber,
            isGroup = r.is_group == 1,
            members = members,
            unread = r.unread_count > 0,
            unreadCount = r.unread_count,
            messages = messages,
            hasMore = #messages >= 20
        })
    end

    return conversations
end

function PhoneStorage.GetMessages(convId, limit, offset)
    limit = limit or 20
    offset = offset or 0
    if not MySQL then return {} end

    local rows = MySQL.query.await([[
        SELECT m.id, m.sender_phone_id, m.sender_number, m.msg_type, m.content, m.media_url, m.reply_to_id, m.status,
               DATE_FORMAT(m.created_at, '%H:%i') AS time
        FROM messages m
        WHERE m.conv_id = ?
        ORDER BY m.id DESC
        LIMIT ? OFFSET ?
    ]], { convId, limit, offset }) or {}

    -- Reverse array so oldest messages appear first in chat history
    local messages = {}
    for i = #rows, 1, -1 do
        local r = rows[i]
        local reactions = MySQL.query.await('SELECT emoji, COUNT(*) as count FROM message_reactions WHERE message_id = ? GROUP BY emoji', { r.id }) or {}

        table.insert(messages, {
            id = tostring(r.id),
            from = r.sender_phone_id == 'me' and 'me' or 'them',
            sender = r.sender_number,
            text = r.content or '',
            type = r.msg_type or 'text',
            mediaUrl = r.media_url,
            replyToId = r.reply_to_id,
            time = r.time,
            status = r.status or 'delivered',
            reactions = reactions
        })
    end

    return messages
end

function PhoneStorage.SendMessage(senderPhoneId, senderNumber, targetNumbers, msgType, content, mediaUrl, replyToId)
    if not MySQL then return nil end

    -- Generate or find existing conversation ID for recipient(s)
    table.sort(targetNumbers)
    local convId = 'conv_' .. table.concat(targetNumbers, '_')

    -- Ensure conversation row exists
    MySQL.insert.await([[
        INSERT INTO conversations (conv_id, is_group, last_message)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE last_message = VALUES(last_message), updated_at = NOW()
    ]], { convId, #targetNumbers > 1 and 1 or 0, content or msgType })

    -- Ensure conversation members exist
    for _, num in ipairs(targetNumbers) do
        MySQL.insert.await([[
            INSERT INTO conversation_members (conv_id, phone_number, unread_count)
            VALUES (?, ?, 1)
            ON DUPLICATE KEY UPDATE unread_count = unread_count + 1
        ]], { convId, num })
    end

    -- Insert message
    local msgId = MySQL.insert.await([[
        INSERT INTO messages (conv_id, sender_phone_id, sender_number, msg_type, content, media_url, reply_to_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'delivered')
    ]], { convId, senderPhoneId, senderNumber, msgType or 'text', content, mediaUrl, replyToId })

    return {
        id = tostring(msgId),
        convId = convId,
        from = 'me',
        sender = senderNumber,
        text = content or '',
        type = msgType or 'text',
        mediaUrl = mediaUrl,
        replyToId = replyToId,
        time = os.date('%H:%M'),
        status = 'delivered'
    }
end

function PhoneStorage.MarkRead(convId, phoneId)
    if MySQL then
        MySQL.query.await('UPDATE conversation_members SET unread_count = 0 WHERE conv_id = ? AND phone_id = ?', { convId, phoneId })
        MySQL.query.await('UPDATE messages SET status = "read" WHERE conv_id = ?', { convId })
    end
end

function PhoneStorage.AddReaction(messageId, phoneId, emoji)
    if MySQL and messageId then
        MySQL.insert.await('INSERT INTO message_reactions (message_id, phone_id, emoji) VALUES (?, ?, ?)', { tonumber(messageId), phoneId, emoji })
    end
end

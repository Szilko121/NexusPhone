fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'nexus-phone'
author 'Nexus State RP'
description 'Moduláris telefon (Qbox / QBCore / ESX / Standalone)'
version '1.1.0'

ui_page 'html/index.html'

shared_scripts {
    'config.lua',
    'bridge/framework.lua',
    'bridge/inventory.lua'
}

client_scripts {
    'client/main.lua'
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'server/storage.lua',
    'server/phone_number.lua',
    'server/main.lua'
}

files {
    'html/index.html',
    'html/**/*'
}

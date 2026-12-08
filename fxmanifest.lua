fx_version "cerulean"
games { "gta5", "rdr3" }
name "cup"
version "0.1.0"
description "Case's UI Panel"
license "MIT"
author "CaseIRL"

rdr3_warning 'I acknowledge that this is a prerelease build of RedM, and I am aware my resources *will* become incompatible once RedM ships.'

ui_page 'cup/ui/index.html'
files {
    'cup/ui/**/*'
}

shared_script 'cup/init.lua'


-- uncomment block to use example commands
client_scripts {
    'examples/*.lua',
}

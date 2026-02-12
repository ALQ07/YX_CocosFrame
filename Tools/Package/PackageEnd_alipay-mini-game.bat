@echo off
set BuildPlatform=%1

echo BuildPlatform:%BuildPlatform%

echo upload ali mini game
rmdir /S/Q d:\www\empireftp\alipay-mini-game\remote
minidev upload -a 2021004125643013 -p d:\www\empireftp\alipay-mini-game --game

@echo off
set BuildPlatform=%1

set ftpname=%projectName%ftp

echo BuildPlatform:%BuildPlatform%


rem wechat upload
chcp 936
if "%BuildPlatform%"=="wechatgame" (
    rmdir /S/Q d:\www\%ftpname%\wechatgame\remote
    C:\"Program Files (x86)"\Tencent\微信web开发者工具\cli.bat upload -v 0.1.%date:~2,2%%date:~5,2%%date:~8,2% -d "test" --project d:\www\%ftpname%\wechatgame
)

rem zhifubao upload
if "%BuildPlatform%"=="alipay-mini-game" (
    echo upload ali mini game
    rmdir /S/Q d:\www\%ftpname%\alipay-mini-game\remote
    minidev upload -a 2021004125643013 -p d:\www\%ftpname%\alipay-mini-game --game
)

rem wechat logout
if "%BuildPlatform%"=="wechatgame" (
   rem  C:\"Program Files (x86)"\Tencent\微信web开发者工具\cli.bat quit
)
@echo off
set BuildPlatform=%1
set projectName=%2
set WebPath=%3

set ftpname=%projectName%ftp

echo BuildPlatform:%BuildPlatform%

if not exist .\node_modules (
   npm install
)

rem delete last build
if exist .\build\%BuildPlatform%  (
   rmdir /S/Q .\build\"%BuildPlatform%"
)

rem wechat login
if "%BuildPlatform%"=="wechatgame" (
    rem del d:\www\%ftpname%\qr\2.jpg
    rem C:\"Program Files (x86)"\Tencent\微信web开发者工具\cli.bat login -f image -o d:\www\%ftpname%\qr\2.jpg
)


rem excel
node Tools\Excel2LuaInJS\update-doc.js autocommit jenkinscommit

if "%BuildPlatform%"=="wechatgame" (
    rem del d:\www\%ftpname%\qr\2.jpg
)

chcp 936
rem cocos build
start /WAIT C:\ProgramData\cocos\editors\Creator\%CocosVersion%\CocosCreator.exe --project . --build "configPath=buildConfig\buildConfig_empire_%BuildPlatform%.json"
if %errorlevel%==36 (
   if "%BuildPlatform%"=="web-mobile" (
       del /S/Q d:\www\%ftpname%\%WebPath%\*
       xcopy /S/E/Y build\%BuildPlatform% d:\www\%ftpname%\%WebPath%\
   )
   else (
       del /S/Q d:\www\%ftpname%\%BuildPlatform%\*
       xcopy /S/E/Y build\%BuildPlatform% d:\www\%ftpname%\%BuildPlatform%\
   )
   exit 0
)
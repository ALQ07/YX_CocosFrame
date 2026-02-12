@echo off
set BuildPlatform=%1

echo BuildPlatform:%BuildPlatform%


del /S/Q d:\www\empireftp\%BuildPlatform%\*
xcopy /S/E/Y buildsvn\%BuildPlatform% d:\www\empireftp\%BuildPlatform%\


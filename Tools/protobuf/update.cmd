@echo off

title protobuf update

set proto=%~dp0..\..\tempsvn\pub\pb\zombie.proto
set pbjs_outDir=%~dp0..\..\assets\GM\Protobuf
set class_outDir=%~dp0..\..\assets\GM\DataMgr\PlayerMgr\Datas

call node "%~dp0bin\update.js" %proto% %pbjs_outDir% %class_outDir%

if %errorlevel% == 0 (
	echo update proto success
	call TortoiseProc /command:commit /path:"%proto%*%pbjs_outDir%*%class_outDir%" /logmsg:"========== update protobuf =========="
) else pause

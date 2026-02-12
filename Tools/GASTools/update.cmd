@echo off
set gas_outDir=%~dp0..\..\assets\plugin\GAS\GASGen

chcp 65001 >nul
REM 运行 generateGTagLib.js
call node %~dp0generateGTagLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGTagLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGAttrLib.js
call node %~dp0generateGAttrLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGAttrLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGAbilityLib.js
call node %~dp0generateGAbilityLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGAbilityLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGASCLib.js
call node %~dp0generateGASCLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGASCLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGEffectLib.js
call node %~dp0generateGEffectLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGEffectLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGFormulaLib.js
call node %~dp0generateGFormulaLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGFormulaLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateAbilityUnitLib.js
call node %~dp0generateAbilityUnitLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateAbilityUnitLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateTriggerGeLib.js
call node %~dp0generateTriggerGeLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateTriggerGeLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateTriggerCueLib.js
call node %~dp0generateTriggerCueLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateTriggerCueLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateMonsterLib.js
call node %~dp0generateMonsterLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateMonsterLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateSkillLib.js
call node %~dp0generateSkillLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateSkillLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGCueLib.js
call node %~dp0generateGCueLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGCueLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateConstantLib.js
call node %~dp0generateConstantLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateConstantLib.js 时出错
    pause
    exit /b %errorlevel%
)

REM 运行 generateGFindRuleLib.js
call node %~dp0generateGFindRuleLib.js

REM 检查上一个命令是否成功
if %errorlevel% neq 0 (
    echo 运行 generateGFindRuleLib.js 时出错
    pause
    exit /b %errorlevel%
)

echo 所有脚本运行完成！
call TortoiseProc /command:commit /path:"%gas_outDir%" /logmsg:"========== update gas =========="

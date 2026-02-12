@echo off
echo 确认设置当前目录的外部链接吗？
pause
cd ..\..\
node Tools\BranchTools\BranchTools.js main_externals
pause
@echo off
echo 确认创建三个分支（clinet、doc和res）的tag吗？
pause
cd ..\..\
node Tools\BranchTools\BranchTools.js main_branches tags
pause
const { execSync } = require('child_process');
const path = require('path');

function getSvnVersion() {
    try {
        const options = { cwd: process.cwd() };
        console.log(process.cwd());
        // 执行svn命令获取版本信息
        const output = execSync('svn info --show-item last-changed-revision', options);
        const version = output.toString().trim();
        return version;
    } catch (error) {
        console.error('Error retrieving SVN version:', error);
        return "0";
    }
}

// 调用函数并打印版本信息
const svnVersion = getSvnVersion();
if (svnVersion) {
    console.log(`Current SVN version: ${svnVersion}`);
} else {
    console.log('Failed to retrieve SVN version.');
}

// 写入文件
const fs = require('fs');
// 获取当前文件路径
var filePath = path.resolve(__dirname, '../../assets/GM/ConfigMgr/Version.ts');
var filePathForJenkinsBuildVersionNumber = path.resolve(__dirname, '../../JenkinsBuildVersionNumber.txt');
console.log(filePath);
// 写入文件
fs.writeFileSync(filePath, `export default "0.1.${svnVersion}";`, { encoding: "utf-8" });
fs.writeFileSync(filePathForJenkinsBuildVersionNumber, `0.1.${svnVersion}`, { encoding: "utf-8" });
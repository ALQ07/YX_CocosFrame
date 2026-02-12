const { execSync } = require('child_process');
const path = require('path');



// 调用函数并打印渠道
const channel = process.argv[2]
if (channel) {
    console.log(`Current channel: ${channel}`);
} else {
    console.log('Failed.');
}

// 写入文件
const fs = require('fs');
// 获取当前文件路径
var filePath = path.resolve(__dirname, '../../assets/GM/ConfigMgr/Channel.ts');
console.log(filePath);
// 写入文件
fs.writeFileSync(filePath, `export default "${channel}";`, { encoding: "utf-8" });
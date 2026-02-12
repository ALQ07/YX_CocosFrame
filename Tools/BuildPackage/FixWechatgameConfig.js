const fs = require('fs');


const content = fs.readFileSync("build/wechatgame/project.config.json", "utf-8");
const json = JSON.parse(content);
json.libVersion = "3.4.4";
fs.writeFileSync("build/wechatgame/project.config.json", JSON.stringify(json, null, 2), "utf-8");
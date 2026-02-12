// 模拟文件读写，这里使用 Node.js 中的 fs 模块，argv[4]确保在 Node.js 环境中运行
const fs = require('fs');
const path = require('path');

// process.argv[2] = path.join(__dirname, "..\\..\\..\\tempsvn\\excel\\pb\\xyzw.proto");
// process.argv[3] = path.join(__dirname, "..\\..\\..\\assets\\GM\\DataMgr\\PlayerMgr\\Datas\\");

console.log(process.argv[3])


function processTMessage() {
    const codeStr = `
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_{0} extends PB_Base {
    //不要删除下面一行注释
    //property begin
    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_{0}"] = PB_{0};`;

    const dir = process.argv[3];
    const proto = process.argv[2];
    const str = fs.readFileSync(proto, 'utf8');
    const pattern = /t_\w+/g;

    // 收集协议中的结构并去重
    const list = [...new Set(str.match(pattern))];

    // 创建不存在的t_型message代码文件
    list.forEach(item => {
        const filename = path.join(dir, "PB_" + item + ".ts");
        if (!fs.existsSync(filename)) {
            fs.writeFileSync(filename, codeStr.replaceAll("{0}", item));
        }
    });

    // 查找已经删除的数据结构
    const files = fs.readdirSync(dir);
    files.forEach(item => {
        if (item.includes(".meta") || /PB_t_\w+_Map/.test(item)) {
            return;
        }
        const name = item.replace(".ts", "").replace("PB_", "");
        if (!list.includes(name)) {
            console.warn("[processTMessage]:在.proto协议文件中没有找到相关的数据结构，建议删除此数据文件：" + item);
        }
    });


    const fieldCodeFormatBegin = "//property begin";
    const fieldCodeFormatEnd = "//property end";
    const fieldCodeFormat = "readonly {1}: {2} = {3};   //{4}";

    // 把声明字段替换到代码中
    list.forEach(item => {
        const filename = path.join(dir, "PB_" + item + ".ts");
        if (fs.existsSync(filename)) {
            let fileContent = fs.readFileSync(filename, 'utf8');
            const fields = GetFields(item);
            const regex = new RegExp(`${fieldCodeFormatBegin}[\\s\\S]*${fieldCodeFormatEnd}`, "mg")
            fileContent = fileContent.replace(regex, `${fieldCodeFormatBegin}
            ${fieldCodeFormatEnd}`);

            let fieldstext = "";
            fields.forEach(fieldInfo => {
                const importText = GetTypeImportText(fieldInfo.type);
                if (!fileContent.includes(importText)) {
                    fileContent = importText + fileContent;
                }
                let fieldCode = fieldCodeFormat.replace("{1}", fieldInfo.field + "?") // 属性名
                    .replace("{2}", GetTypeDefineText(fieldInfo.type)) //类型声明
                    .replace("{3}", GetTypeDefaultValue(fieldInfo.type)) //默认值
                    .replace("{4}", fieldInfo.desc); //描述
                fieldstext += "    " + fieldCode + "\n";
            });
            fileContent = fileContent.replace(regex, `${fieldCodeFormatBegin}
${fieldstext}
    ${fieldCodeFormatEnd}`);
            fs.writeFileSync(filename, fileContent);
        } else {
            console.error("数据文件不存在：" + filename);
        }
    });

    console.log("生成普通数据同步辅助代码完成!");
}

function processMapTMessage() {
    const codeStr =
        `import { PB_BaseMap } from "../PB_BaseMap";
import { PB_{0} } from "./PB_{0}"

class PB_{0}_Map extends PB_BaseMap<PB_{0}_Map> {
    protected readonly elementType: any = PB_{0};
}

window["PBClassMap"]["PB_{0}_Map"] = PB_{0}_Map;`;

    const dir = process.argv[3];
    const proto = process.argv[2];
    const str = fs.readFileSync(proto, 'utf8');
    const pattern = /(repeated|map).+?t_\w+/g;
    const patternMessage = /t_\w+/g;

    // 收集协议中的结构并去重
    const matches = str.match(pattern);
    if (matches) {
        const list = [...new Set(matches.map(match => match.match(patternMessage)[0]))];

        // 创建不存在的t_型message代码文件
        list.forEach(item => {
            const filename = path.join(dir, "PB_" + item + "_Map.ts");
            if (!fs.existsSync(filename)) {
                fs.writeFileSync(filename, codeStr.replaceAll("{0}", item));
            }
        });


        // 查找已经删除的数据结构
        const files = fs.readdirSync(dir);
        files.forEach(item => {
            if (item.includes(".meta") || ! /PB_t_\w+_Map/.test(item)) {
                return;
            }
            const name = item.replace(".ts", "").replace("PB_", "").replace("_Map", "");
            if (!list.includes(name)) {
                console.warn("[processMapTMessage]:在.proto文件中没有找到相关的数据结构，建议删除此数据文件：" + item);
            }
        });

    }

    console.log("生成map数据同步辅助代码完成!");
}

// 获取类型、字段名和注释 返回[{type,field,desc},{type,field,desc}...]
function GetFields(message) {
    const ret = [];
    //const pattern = new RegExp(`message\\s*?${message}[^{a-zA-Z]*?{[\\s\\S]*?\\n}`);
    const pattern = new RegExp(`^message\\s+${message}\\s*{\\s*[^}]*\\s*}`, "mg");
    const proto = process.argv[2];
    const protoFileContent = fs.readFileSync(proto, 'utf8');
    const mr = protoFileContent.match(pattern); // 匹配协议结构整体

    if (mr.length === 1) {
        let matchMessage = mr[0].match(new RegExp(`message`, 'g'));
        if (matchMessage.length !== 1) {
            console.error("错误匹配到多个message：" + message);
            return ret;
        }

        const patternField = /(.*?)(\w+)\s*?=\s*?\d+\s*?;(.*)/g;
        const mr1 = [...mr[0].matchAll(patternField)];  // 匹配协议结构中的字段

        mr1.forEach(item => {
            const one = {};
            one["type"] = item[1].trim();  // 类型
            // const mr2 = one["type"].match(/t_\w+/);
            // if (mr2) {
            //     if (one["type"].includes("repeated") || one["type"].includes("map")) {
            //         one["type"] = "Lua/Data/Cache/PB_Map_" + mr2[0];
            //     } else {
            //         one["type"] = "Lua/Data/Cache/PB_" + mr2[0];
            //     }
            // }
            one["field"] = item[2].trim();  // 字段名
            one["desc"] = item[3].trim();  // 注释
            ret.push(one);
        });
    } else {
        console.error("协议结构有且只能定义一次:" + message);
    }

    return ret;
}

function GetTypeDefaultValue(type) {
    if (type == "string" || type == "bytes") {
        return "\"\"";
    }
    else if (type == "int32" || type == "int64") {
        return 0;
    }
    else if (/repeated/.test(type)) {
        return "[]"
    }
    else if (/map/.test(type)) {
        return "null";
    }
    else if (/t_/.test(type)) {
        return "null";
    }
    else {
        return "{}";
    }
}

function GetTypeImportText(type) {

    if (/t_/.test(type)) {
        const regex = /t_\w+/;
        const match = type.match(regex);
        return `import { PB_${match[0]} } from \"./PB_${match[0]}\";\n`
    } else {
        return "";
    }
}

function GetTypeDefineText(type) {
    if (type == "string" || type == "bytes") {
        return "string";
    }
    else if (type == "int32" || type == "int64") {
        return "number";
    }
    else if (/map/.test(type)) {
        const regex = /map<(\w+),\s*(\w+)>/;
        const match = type.match(regex);
        const normalTypeText1 = GetTypeDefineText(match[1]);
        const normalTypeText2 = GetTypeDefineText(match[2]);
        if (/t_/.test(match[2])) {
            return `PB_BaseMap<${normalTypeText2}>`
        } else {
            return `{ [k: ${normalTypeText1}]: ${normalTypeText2} }`;
        }
    }
    else if (/repeated/.test(type)) {
        const regex = /repeated\s*(\w+)/;
        const match = type.match(regex);
        const typeText = GetTypeDefineText(match[1]);
        return `${typeText}[]`;
    }
    else {
        if (/t_/.test(type)) {
            return `PB_${type}`;
        }
        else {
            return `pb.I${type}`;
        }
    }
}

// 调用示例

processTMessage();
processMapTMessage();

// 修改重命名逻辑，增加错误处理和重试机制
function safeRename(filePathName) {
    try {
        // 检查文件是否存在
        if (!fs.existsSync(filePathName)) {
            console.error(`文件不存在: ${filePathName}`);
            return false;
        }

        const tmpPath = filePathName + '.tmp';

        // 写入临时文件
        fs.writeFileSync(tmpPath, fs.readFileSync(filePathName, 'utf8'));

        // 尝试删除原文件，使用重试机制
        let deleteAttempts = 3;
        while (deleteAttempts > 0) {
            try {
                fs.unlinkSync(filePathName);
                break;
            } catch (e) {
                deleteAttempts--;
                if (deleteAttempts === 0) {
                    console.error(`删除文件失败: ${filePathName}`, e);
                    return false;
                }
                // 等待100ms后重试
                require('timers/promises').setTimeout(100);
            }
        }

        // 尝试重命名，使用重试机制
        let renameAttempts = 3;
        while (renameAttempts > 0) {
            try {
                fs.renameSync(tmpPath, filePathName);
                return true;
            } catch (e) {
                renameAttempts--;
                if (renameAttempts === 0) {
                    console.error(`重命名文件失败: ${tmpPath} -> ${filePathName}`, e);
                    return false;
                }
                // 等待100ms后重试
                require('timers/promises').setTimeout(100);
            }
        }
    } catch (e) {
        console.error(`处理文件时出错: ${filePathName}`, e);
        return false;
    }
}

// 处理所有.ts文件
fs.readdir(process.argv[3], (err, files) => {
    if (err) {
        console.error('读取目录失败:', err);
        return;
    }

    for (const file of files) {
        if (path.extname(file).toLowerCase() == ".ts") {
            const filePathName = path.join(process.argv[3], file);
            safeRename(filePathName);
        }
    }
});


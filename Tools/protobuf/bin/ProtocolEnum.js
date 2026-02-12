const fs = require('fs');
const path = require('path');


class SC {
    constructor() {
        this.message = "";
        this.type = "";
        this.desc = "";
        this.bReuse = false;  //是否是复用协议
    }

    IsValid() {
        return this.message.length > 0;
    }
}

class CS extends SC { }

class ProtoInfo {
    constructor() {
        this.id = "";
        this.sc = new SC();
        this.cs = new CS();
    }

    setInfo(message, desc, reuse) {
        if (message.startsWith("CS")) {
            if (this.cs.message.Length > 0) {
                Debug.LogError("ProtocolID" + this.id + " 已经有这个message名了" + message);
            }
            else {
                this.cs.message = "\"" + message + "\"";
                this.cs.type = "proto.pb." + message;
                this.cs.desc = desc;
                this.cs.bReuse = reuse;
            }
        }
        else if (message.startsWith("SC")) {
            if (this.sc.message.Length > 0) {
                Debug.LogError("ProtocolID" + this.id + " 已经有这个message名了 " + message);
            }
            else {
                this.sc.message = "\"" + message + "\"";
                this.sc.type = "proto.pb." + message;
                this.sc.desc = desc;
                this.sc.bReuse = reuse;
            }
        }
        else { }
    }

    IsDone() {
        return this.cs.IsValid() && this.sc.IsValid();
    }

    GetTheSamePartByMessage() {

        if (!sc.bReuse) {
            var name = this.sc.message.replace("SC", "");
            name = name.Replace("\"", "");
            return name;
        }

        if (!cs.bReuse) {
            var name = this.cs.message.replace("CS", "");
            name = name.Replace("\"", "");
            return name;
        }

        return "";
    }
}



class ProtocolTypeInfo {
    constructor() {
        this.message = "";
        this.type = "";
    }
}

function main() {
    if (process.argv.length < 4) {
        console.log(__dirname);
        console.log("参数错误！");
        console.log("usage: node ProtocolEnum.js .\\test.proto .\\protoenum.ts");
        return;
        // process.argv[2] = "D:\\yx\\knight\\framework\\tempsvn\\excel\\pb\\knight.proto";
        // process.argv[3] = "D:\\yx\\knight\\framework\\assets\\GM\\Protobuf\\pbenum1.ts";
    }

    const pl = {};
    const ptil = [];

    //
    const buffer = fs.readFileSync(process.argv[2], 'utf8');
    const lines = buffer.split('\n');

    const KEY_PID = /PID\D*(\d+)/;
    const KEY_MESSAGE = /message\W+(\w+)/;
    const KEY_INCLUDE = /include\W+(\w+)/;

    //识别协议号及其协议收发结构
    let index = 0;
    while (index < lines.length) {
        const item = lines[index];
        const idMatch = item.match(KEY_PID);
        if (idMatch && idMatch[1].length > 0) {
            const id = idMatch[1];
            pl[id] = new ProtoInfo();
            pl[id].id = id;
            const desc = lines[index - 1];
            do {
                index++;
                const item = lines[index];
                try {
                    const message = item.match(KEY_MESSAGE);
                    const include = item.match(KEY_INCLUDE);
                    const idm = item.match(KEY_PID);
                    if (idm) {
                        if (!pl[id].sc.IsValid()) {
                            console.warn("协议号:" + id + " 协议内容信息不全，请查看定义！");
                        }
                        break;
                    }
                    if (message && !include) {
                        pl[id].setInfo(message[1], desc);
                    } else if (!message && include) {
                        pl[id].setInfo(include[1], desc, true);
                    }
                    if (pl[id].IsDone()) {
                        break;
                    }
                } catch (e) {
                    console.log(`协议错误：${id}`);
                    throw (e);
                }
            } while (index < lines.length);
        } else {
            index++;
        }
    }

    // 导出类型
    const typeRegex = /^message\W+?(\w+)/mg;
    while ((match = typeRegex.exec(buffer)) !== null) {
        if (match[1].length > 0) {
            const temp = new ProtocolTypeInfo();
            temp.message = `"${match[1]}"`;
            temp.type = `proto.pb.${match[1]}`;
            ptil.push(temp);
        } else {
            console.log("导出类型碰到错误.");
        }
    }

    let ProtocolTypeEnum = "export const ProtocolTypeEnum = {\n";
    const allMessageMathes = [...buffer.matchAll(/^message\s+(\w+)\s*{\s*([^}]*)\s*}/mg)];
    for (const message of allMessageMathes) {
        ProtocolTypeEnum += "\t" + message[1] + ":{\n";
        for (const key of message[2].matchAll(/(.+)/g)) {
            const result = key[0].match(/\s*(repeated|map.+?\,)?\s*(\w+)\W+(\S+)/);
            ProtocolTypeEnum += "\t\t" + result[3] + ":{\n";
            const bArray = result[1] === "repeated" ? "true" : "false";
            const bMap = result[1] && result[1].includes("map") ? "true" : "false";
            const bBaseType =
                result[2] === "int32"
                || result[2] === "string"
                || result[2] === "int64"
                || result[2] === "bytes"
                || result[2] === "bool"
                || result[2] === "float"
                || result[2] === "double";
            const msgstr = bBaseType ? "null" : `"${result[2]}"`;
            let type;
            if (bBaseType) {
                switch (result[2]) {
                    case "int32": type = "\"number\""; break;
                    case "string": type = "\"string\""; break;
                    case "int64": type = "\"number\""; break;
                    case "bytes": type = "\"string\""; break;
                    case "bool": type = "\"boolean\""; break;
                    case "float": type = "\"number\""; break;
                    case "double": type = "\"number\""; break;
                    default: type = "null";
                }
            } else {
                type = `proto.pb.${result[2]}`;
            }

            ProtocolTypeEnum += `\t\t\ttype: ${type},\n`;
            ProtocolTypeEnum += msgstr === "null" ? "//" : "";
            ProtocolTypeEnum += `\t\t\tmessage: ${msgstr},\n`;
            ProtocolTypeEnum += bArray === "false" ? "//" : "";
            ProtocolTypeEnum += `\t\t\tbArray: ${bArray},\n`;
            ProtocolTypeEnum += bMap === "false" ? "//" : "";
            ProtocolTypeEnum += `\t\t\tbMap: ${bMap},\n`;
            ProtocolTypeEnum += "\t\t},\n";
        }
        ProtocolTypeEnum += "\t},\n";
    }
    ProtocolTypeEnum += "};\n";

    let filebuf = "//本文件为导出文件，切勿修改！\n\n\n\n";
    filebuf += "import proto from \"./pb.js\";\n\n";
    filebuf += "export const ProtocolIDEnum = {\n";
    for (const id in pl) {
        filebuf += `\t${id}: { CS: { message: ${pl[id].cs.message || "null"}, type: ${pl[id].cs.type || "null"} }, SC: { message: ${pl[id].sc.message || "\"Database\""}, type: ${pl[id].sc.type || "proto.pb.Database"} } }, //${pl[id].sc.desc}\n`;
    }
    filebuf += "};\n\n";
    filebuf += ProtocolTypeEnum;

    fs.writeFileSync(process.argv[3], filebuf);
}

main();

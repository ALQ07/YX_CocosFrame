import { readFileSync, renameSync, rmSync, writeFileSync } from "fs";
import { PubRootUrl, branchName, isTrunk, runCmd } from "./main";

export const methods: { [key: string]: (...any: any) => any } = {};

methods.svnUpdate = (path?: string) => runCmd("TortoiseProc", "/command:update", `/path:"${Editor.Project.path}/${path ? path : ""}"`);
methods.svnCommit = (path?: string) => runCmd("TortoiseProc", "/command:commit", `/path:"${Editor.Project.path}/${path ? path : ""}"`);
methods.svnLog = (path?: string) => runCmd("TortoiseProc", "/command:log", `/path:"${Editor.Project.path}/${path ? path : ""}"`);

methods.updateFightServer = () => {
    if (isTrunk || !branchName) {
        Editor.Dialog.error("无效分支");
        return;
    }

    let codeRootDir = `${Editor.Project.path}/assets/plugin`;
    let codeDir = `${codeRootDir}/FightServer`;
    let codeTmpDir = `${codeRootDir}/FightServer@update`;
    try { rmSync(codeTmpDir, { recursive: true, force: true }); } catch { }

    let result = runCmd("svn", "co", "-q", `${PubRootUrl}pub/branches/${branchName}/fight_ts`, `"${codeTmpDir}"`);
    if (result.status != 0) {
        Editor.Dialog.error(result.stderr);
        try { rmSync(codeTmpDir, { recursive: true, force: true }); } catch { }
        return;
    }
    try { rmSync(codeDir, { recursive: true, force: true }); } catch { }
    try { rmSync(`${codeTmpDir}/.svn`, { recursive: true, force: true }); } catch { }
    try { rmSync(`${codeTmpDir}/.svn`, { recursive: true, force: true }); } catch { }   // windows权限问题导致svn目录无法删除
    try { renameSync(codeTmpDir, codeDir); } catch (e: any) {
        Editor.Dialog.error("" + e);
        try { rmSync(codeTmpDir, { recursive: true, force: true }); } catch { }
        return;
    }
    try {
        let excelPath = `${codeDir}/Tool/excelConfig.ts`;
        let content = `type IExcel = typeof import("../../../GM/DataMgr/ExcelData/excel").excel;
let excel: IExcel;
export function initExcel(excelConfig: IExcel) {
    excel = excelConfig
}
export { excel };`;
        writeFileSync(excelPath, content, "utf-8");
    } catch (e: any) { }

    // Editor.Message.request("asset-db", "refresh-asset", "db://assets");
    runCmd("TortoiseProc", "/command:commit", `/path:"${codeDir}"`, `/logmsg:"========== 更新服务器战斗代码 =========="`);
}

methods.updateExcel = () => runCmd("start", "cmd", "/c", Editor.Project.path + "/Tools/Excel2LuaInJS/updateExcel.cmd");
methods.updateProto = () => runCmd(Editor.Project.path + "/Tools/protobuf/update.cmd");
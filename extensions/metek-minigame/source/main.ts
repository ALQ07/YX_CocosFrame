import { spawnSync } from "child_process";

export const ClientRootUrl = `http://a1svn.360me.cn:10062/svn/h5_rogue/`;
export const PubRootUrl = `http://a1svn.360me.cn:10062/svn/h5_rogue/`;
export let branchName: string;
export let isTrunk = false;

export const runCmd = (command: string, ...args: string[]) => spawnSync(command, args, { encoding: "utf-8", shell: true });

import { methods as tools } from "./projectTools";
export const methods: { [key: string]: (...any: any) => any } = {
    ...tools,
}

export const load = () => {
    let result = runCmd("svn", "info", "--show-item=url", Editor.Project.path);
    if (result.status != 0) throw result.stderr;

    let url = result.stdout.trim();
    let name = url.split('/').pop();
    if (name && name == "trunk")
        isTrunk = true;
    else
        branchName = name as string;
}

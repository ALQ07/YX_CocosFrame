{
    let originResize = EditBox._EditBoxImpl.prototype["_resize"];
    EditBox._EditBoxImpl.prototype["_resize"] = function (...args: any[]) { try { originResize.apply(this, ...args); } catch (e) { } }
}

import { Asset, AssetManager, Constructor, EditBox, Prefab, assetManager, error, instantiate, sys } from "cc";
import { DEBUG } from "cc/env";
import { eChannel } from "../../../GM/SDKMgr/SDKDefine";
import GM from "../../../GM/GM";
import { UIComponent } from "../../../GM/UIMgr/UIComponent";
import { UIArg, UIResult } from "../../../GM/UIMgr/UIMgr";

export function canDebug(): boolean {
    return DEBUG || GM.ConfigMgr.GetChannel() == eChannel.guest;
}

export function debugLoad<T extends Asset>(path: string, type: Constructor<T> | null, onComplete?: ((err: Error | null, data: T) => void) | null): void {
    GM.ResMgr.Res.load("debug/res/" + path, type, onComplete);
}

export function debugOpen(path: string, data?: UIArg, afterClose?: Function, openCB?: Function) {
    let result: UIResult = {};
    setTimeout(() => debugLoad(path, Prefab, (err, prefab) => {
        if (err) return error(err);
        let ui = instantiate(prefab).getComponent(UIComponent), prefabUrl = "debug/res/" + path;
        ui.prefabUrl = prefabUrl;
        (GM.UIMgr as any).uiInfos[ui.node.uuid] = ui.node;
        ui.node.setParent((GM.UIMgr as any).layers[ui.uiType]);
        GM.UIMgr.Open({ name: "", prefab: prefabUrl }, data, afterClose);
    }), 0);
    return result;
}

export function debugPolyfill(Class: Constructor, ...methods: string[]) {
    return (target: new () => any) => {
        let editor = new target();
        if (!editor) return;
        for (let method of methods) {
            let origin = Class.prototype[method];
            if (origin) {
                Class.prototype[method] = function (...args: any[]) {
                    origin.apply(this, args);
                    if (!canDebug()) return;
                    editor[method](this, ...args);
                }
            }
        }
    }
}
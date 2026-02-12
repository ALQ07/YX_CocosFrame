import { Asset } from "cc";
import { AssetManager } from "cc";
import GM from "../GM";

class AsyncRes {
    async load(path): Promise<Asset> {
        return new Promise<Asset>((resolve, reject) => {
            GM.ResMgr.Res.load(path, (error, asset) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(asset);
                }
            });
        });
    }
}

class ResMgr {
    private static instance: ResMgr;

    public static getInstance(bundle: AssetManager.Bundle): ResMgr {
        if (!ResMgr.instance) {
            ResMgr.instance = new ResMgr();
        }
        ResMgr.instance._Res = bundle;
        return ResMgr.instance;
    }

    public AsyncRes: AsyncRes = new AsyncRes();

    private _Res: AssetManager.Bundle;
    public get Res(): AssetManager.Bundle {
        return ResMgr.instance._Res
    };


}

export default ResMgr;
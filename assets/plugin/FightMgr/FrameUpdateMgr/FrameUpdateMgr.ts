
export default class FrameUpdateMgr {
    private static _instance: FrameUpdateMgr;
    private _updateList: ((dt: number) => void)[] = [];
    public static get Instance(): FrameUpdateMgr {
        if (!this._instance) {
            this._instance = new FrameUpdateMgr();
        }
        return this._instance;
    }

    /**
     * 注册更新函数
     * @param func 
     */
    public register(func: (dt: number) => void) {
        if (this._updateList.indexOf(func) < 0) {
            this._updateList.push(func);
        }
    }

    /**
     * 注销更新函数
     * @param func 
     */
    public unregister(func: (dt: number) => void) {
        let index = this._updateList.indexOf(func);
        if (index >= 0) {
            this._updateList.splice(index, 1);
        }
    }

    /**
     * 清空更新函数
     */
    public destory() {
        FrameUpdateMgr._instance = null;
    }

    /**
     * 执行更新函数
     */
    public update(dt: number) {
        for (let i = 0; i < this._updateList.length; i++) {
            this._updateList[i](dt);
        }
    }
}
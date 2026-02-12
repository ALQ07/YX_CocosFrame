import { DEBUG } from "cc/env";
import GM from "../../GM";
import { instantiate, log, Node, Prefab } from "cc";

export default class TestToolMgr {
    private _showGuide: boolean = null;
    private _fightSpeed: number = null;

    constructor() {
        const datastr: string = localStorage.getItem('TestData');
        const testdata: { showGuide: boolean, fightSpeed: number } = datastr ? JSON.parse(datastr) : { showGuide: true, fightSpeed: 1 };
        this._showGuide = testdata.showGuide;
        this._fightSpeed = testdata.fightSpeed;
    }

    init(root: Node) {
        GM.ResMgr.Res.load('modules/TestTools/TestTools', Prefab, (e: Error, res: Prefab) => {
            if (e) {
                log(e.message);
                return;
            }
            root.getChildByName('Canvas').addChild(instantiate(res));
        });
    }

    public get showGuide(): boolean {
        return this.state && this._showGuide;
    }

    public set showGuide(value: boolean) {
        this._showGuide = value;
        localStorage.setItem('TestData', JSON.stringify({ showGuide: this._showGuide, fightSpeed: this._fightSpeed }));
    }

    public get fightSpeed(): number {
        return this.state ? this._fightSpeed : 1;
    }

    public set fightSpeed(value: number) {
        this._fightSpeed = value;
        localStorage.setItem('TestData', JSON.stringify({ showGuide: this._showGuide, fightSpeed: this._fightSpeed }));
    }

    public get state(): boolean {
        return DEBUG;
    }

}
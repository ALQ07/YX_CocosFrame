import { excel } from '../DataMgr/ExcelData/excel';
import { EventList } from '../EventMgr/EventList';
import GM from '../GM';
import { Node } from 'cc';

export default class GuideMgr {
    private static _inst: GuideMgr;
    public static getInstance(): GuideMgr {
        if (this._inst == null) {
            this._inst = new GuideMgr();
        }
        return this._inst;
    }

    private _active = true;

    private _guideMap: {
        [key: string]: {
            state: boolean;
            node: Node;
            boot: boolean;
        }
    };

    private _showPannels: { [key: string]: Node } = {};

    /**
     * 当前显示引导的UI层级
     */
    private _nowUiType: number = 0;

    // 重复引导配置（解决循环触发问题）
    public repeatGuideConfig: { [key: number]: number[] } = {
        1006: [20001],
        1071: [20002],
    }

    constructor() {

    }

    public get active() {
        return this._active;
    }

    public set active(state: boolean) {
        this._active = state;
    }

    public get showPanels() {
        return this._showPannels;
    }

    public get nowUiType() {
        return this._nowUiType;
    }

    public set nowUiType(value: number) {
        this._nowUiType = value;
    }

    public get guideMap() {
        return this._guideMap;
    }

    init() {
        this._guideMap = {};
        Object.keys(excel.guide_guide).forEach((key) => {
            this._guideMap[key] = {
                state: !this._active || !!GM.DataMgr.PlayerMgr.player.guideSystem.guideMap[key]?.guideState,
                node: null,
                boot: false,
            }
        });
    }

    // // 停止交互检查
    // stopInteractCheck() {
    //     // console.log('停止交互检查!');
    //     clearTimeout(this._timer);
    // }

    // // 重启交互检查
    // startInteractCheck() {
    //     this._timer = setTimeout(this.onGuideBootTrue, 3000);
    // }

    /**
     * 设置触发器状态 若状态列表缺失默认为true
     * @param guideIds 引导列表
     * @param states 状态列表
     */
    setBoot(guideIds: number[], states?: boolean[]) {
        guideIds.forEach((guideId, index) => {
            this._guideMap[guideId].boot = states ? states[index] : true;
        });
        GM.EventMgr.Emit(EventList.GUIDE_RECHECK);
    }

    /**
     * 战斗引导检查
     * @param guideId 引导id
     */
    fightGuideCheck(guideId: number, callback: () => void) {
        if (this._guideMap[guideId]?.state) {
            callback();
            return;
        }
        Object.values(excel.guide_constant).forEach(one => {
            if (one.Value1 === guideId) {
                const onGuideCompleted: (proto: number, guide: any) => void = (proto: number, guideID: number) => {
                    if (guideID === one.Value2) {
                        callback();
                        GM.EventMgr.UnListen([EventList.GUIDE_FINISH], onGuideCompleted, null);
                    }
                }
                GM.EventMgr.Listen([EventList.GUIDE_FINISH], onGuideCompleted, null);
                GM.GuideMgr.setBoot([one.Value1]);
            }
        });
    }

    /**
     *  通过引导
     * @param guideId 引导ID
     * @param cback 回调
     */
    passGuide(guideId: number, cback?: Function) {
        const guide = excel.guide_guide[guideId];
        if (guide.isMust) {
            GM.Network.SendMsg(11600, { guideId: guide.ID }, (proto: number, data: any) => {
                GM.GuideMgr.guideMap[guide.ID].state = true;
                if (cback) {
                    cback();
                }
                GM.EventMgr.Emit(EventList.GUIDE_FINISH, guideId);
                GM.EventMgr.Emit(EventList.GUIDE_RECHECK);
            }, null);
        } else {
            GM.GuideMgr.guideMap[guide.ID].boot = false;
            if (cback) {
                cback();
            }
            GM.EventMgr.Emit(EventList.GUIDE_FINISH, guideId);
            GM.EventMgr.Emit(EventList.GUIDE_RECHECK);
        }
    }
}
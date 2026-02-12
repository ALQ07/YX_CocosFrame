import { _decorator, Component, Node, Enum, CCInteger, EventTouch, Button, Label } from "cc";
import GM from "../GM";
import { PlayerPMList } from "../PlayerPrefsMgr/PlayerPrefsMgr";
import { EventList } from "../EventMgr/EventList";
import { EventID } from "../EventMgr/EventMgr";
import { IDataChange } from "../DataMgr/PlayerMgr/PlayerMgr";

const { ccclass, property } = _decorator;

export enum eRedPointType {
    Once = 1, //每次登录点亮，查看后关闭
    Normal = 2, //正常条件红点
    Check = 3, //达到条件且看过后就不再点亮
    DayLogin = 4, //每日第一次登录红点
    TimeLimit = 5, //时间区间红点
}

// export enum eRedPointState {
//     NoLightUp = 0, //未激活
//     LightUp = 1, //已点亮
// }

export type eRedPointState = number;

const epRedPointType = Enum(eRedPointType);

export class RedPointBase extends Component {
    @property({ type: epRedPointType })
    public type: eRedPointType = eRedPointType.Normal; //红点的类型
    @property({ type: CCInteger })
    public id: number = 0; //绑定的一个索引index，具体可以根据红点类型来定

    public showNum: boolean = false; //是否显示数字

    protected redName: string = "RedPointBase"; //红点的名字，调试用
    protected active: boolean = false; //红点是否激活。指被引用或者被绑定
    protected stateUnlock: boolean = false; //系统开启状态。是否解锁
    protected referenceMap: RedPointBase[] = []; //引用其他红点
    protected stateBase: eRedPointState = 0; //基础状态
    protected stateSelf: eRedPointState = 0; //自身状态
    protected state: eRedPointState = 0; //红点最终状态
    protected parent: RedPointBase = null; //红点数据的上一级实例数据
    protected args = null; //绑定时传入的参数
    protected mdata = null; //绑定时传入的参数
    protected list: any[] = []; //红点列表
    protected systemUnlockID = null; //系统开启id
    protected listenList: EventID[] = []; //监听列表
    protected listenCallback: (key, data, changeList) => void = null; //监听回调

    protected root: RedPointBase = null;

    protected Init(...params) { }//派生类重写

    /**
     * 检查红点类型
     * @param redPointNode 红点节点
     */
    private CheckType(redPointNode: Node) {
        var name = redPointNode.name;
        var lowerName = name.toLowerCase();
        if (lowerName == "redpointlogin") {
            return eRedPointType.Once;
        }
        else if (lowerName == "redpoint") {
            return eRedPointType.Normal;
        }
        else if (lowerName == "redpointcheck") {
            return eRedPointType.Check;
        }
        else if (lowerName == "redpointdaylogin") {
            return eRedPointType.DayLogin;
        }
        else if (lowerName == "redpointtimelimit") {
            return eRedPointType.TimeLimit;
        }
    }

    public start(): void {
        this.Init(this.id);

        //assert(this.CheckType(this.node) == this.type, "红点类型不匹配! " + this.redName)
        this.root = this;
        this.Activate();
        this.UpdateShow();
    }

    /**
     * 设置ID
     * @param id 
     */
    public setId(id: number) {
        this.id = id;
        this.Refresh();
    }

    /**
     * 刷新红点
     */
    public Refresh() {
        if (this.listenCallback) {
            this.listenCallback(null, null, null);
        }
    }

    public Activate() {
        for (var i = 0; i < this.list.length; i++) {
            const v = this.list[i];
            if (Array.isArray(v) && RedPointBase.isRedPointBaseConstructor(v[0])) {
                let subRedPoint: RedPointBase;
                if (v[1]) {
                    subRedPoint = new v[0](...v[1]);
                    subRedPoint.Init(...v[1]);
                } else {
                    subRedPoint = new v[0]();
                    subRedPoint.Init(null);
                }
                subRedPoint.node = this.node;
                subRedPoint.root = this.root;
                subRedPoint.mdata = this.mdata;
                subRedPoint.parent = this;
                subRedPoint.IsDestroyed = this.IsDestroyed; //红点是否已经释放，取决于根节点是否释放
                //subRedPoint.Init();
                subRedPoint.Activate();
                this.referenceMap.push(subRedPoint);
            } else {
                this.listenList.push(v);
            }
        }

        if (!this.listenCallback) {
            this.listenCallback = (key, data, changeList) => {
                if (!this.root.isValid) {
                    return;
                }
                this.stateSelf = this.OnListenDataChange(key, data, changeList);
                this.stateUnlock = this.IsSystemUnlock();
                this.TryCallback();
            };
        }

        GM.EventMgr.Listen(this.listenList, this.listenCallback, this)

        this.stateUnlock = this.IsSystemUnlock();
        if (this.type == eRedPointType.Once) {
            // var cacheLoginTime = GM.PlayerPM.GetValueByKey(PlayerPMList.RedPoint_LoginKey, `${this.redName}-${this.id}`, "0", true);
            // cacheLoginTime = Number(cacheLoginTime);
            this.stateBase = 1;
            this.stateSelf = this.OnListenDataChange(null, null, null);
            GM.EventMgr.Listen([EventList.REDPOINT_LOGINKEY], (key, data: any, changeList) => {
                if (!this.root.isValid) {
                    return;
                }
                if (data.id == this.id && data.redName == this.redName) {
                    // GM.PlayerPM.SetValueByKey(PlayerPMList.RedPoint_LoginKey, `${this.redName}-${this.id}`, GM.Network.GetServerTime().toString(), true);
                    this.stateBase = 0;
                    this.TryCallback();
                }
            }, this);
        }
        else if (this.type == eRedPointType.Normal) {
            this.stateBase = 1;
            this.stateSelf = this.OnListenDataChange(null, null, null);
        }
        else if (this.type == eRedPointType.DayLogin) {
            this.stateSelf = this.OnListenDataChange(null, null, null);
            var cacheTime = GM.PlayerPM.GetValueByKey(PlayerPMList.RedPoint_DayLoginKey, `${this.redName}-${this.id}`, "0", true);
            cacheTime = Number(cacheTime);
            var nowTime = GM.Network.GetServerTime();
            var cacheDays = Math.floor(cacheTime / 3600 / 24);
            var nowDays = Math.floor(nowTime / 3600 / 24);
            if (cacheDays === nowDays) {
                this.stateBase = 0;
            } else {
                this.stateBase = 1;
            }

            // this.node.on(Node.EventType.NODE_DESTROYED, () => {
            //     if (!this.parent) {
            //         GM.PlayerPM.SetValueByKey(PlayerPMList.RedPoint_DayLoginKey, `${this.redName}-${this.id}`, nowTime.toString(), true);
            //         this.stateBase = 0;
            //         this.TryCallback();
            //     }
            // }, this);
            GM.EventMgr.Listen([EventList.REDPOINT_DAYLOGINCLICK], (key: EventID, data: any, changeList: IDataChange[]) => {
                GM.PlayerPM.SetValueByKey(PlayerPMList.RedPoint_DayLoginKey, `${this.redName}-${this.id}`, nowTime.toString(), true);
                if (!this.root.isValid) {
                    return;
                }
                if (data.id == this.id && data.redName == this.redName) {
                    this.stateBase = 0;
                    this.TryCallback();
                }
            }, this)
        }
        else if (this.type == eRedPointType.Check) {
            this.stateBase = 1;
            this.stateSelf = this.OnListenDataChange(null, null, null);
        }
        else if (this.type == eRedPointType.TimeLimit) {
            this.stateBase = 1;
            this.stateSelf = this.OnListenDataChange(null, null, null);
            this.schedule(() => {
                if (!this.root.isValid) {
                    return;
                }
                this.stateSelf = this.OnListenDataChange(null, null, null);
                this.TryCallback();
            }, 1)
        }
        this.state = this.CheckAllState();
    }

    public static isRedPointBaseConstructor(ctor: new () => RedPointBase) {
        return ctor.prototype instanceof RedPointBase;
    }

    public IsDestroyed(obj: RedPointBase) {
        return !obj.root.isValid;
    }

    private IsSystemUnlock() {
        if (this.systemUnlockID) {
            return true; //检测系统是否开放
        }
        return true;
    }

    private TryCallback() {
        var newState = this.CheckAllState();
        var changed = this.state != newState;
        this.state = newState;
        if (changed) {
            if (this.parent) {
                this.parent.TryCallback();
            } else {
                this.UpdateShow();
            }
        }
    }

    private CheckAllState() {
        if (!this.stateUnlock || !this.stateBase) {
            return 0;
        }
        var stateReference = 0;
        this.referenceMap.forEach(v => {
            stateReference = this.showNum ? (stateReference + v.state) : (stateReference || v.state);
        });
        var ret = this.showNum ? (stateReference + this.stateSelf) : (stateReference || this.stateSelf);
        return ret;
    }

    private UpdateShow() {
        // if (this.IsNewRedPointPrefab(this.node)) {
        //     if (this.state == 0) {
        //         this.node.getChildByName("red").active = false;
        //     }
        //     else if (this.state == 1) {
        //         this.node.getChildByName("red").active = true;
        //     }
        //     else if (this.state == 2) {
        //         this.node.getChildByName("red").active = false;
        //     }
        //     else if (this.state == 3) {
        //         this.node.getChildByName("red").active = true;
        //     }
        //     else {
        //         error("unkown state redpoint name:" + this.redName);
        //     }
        // } else {
        this.node.active = this.state != 0
        const countLabel = this.node.children[0];
        if (countLabel) {
            if (this.state != 0) {
                countLabel.getComponent(Label).string = this.state > 99 ? "99+" : this.state.toString();
            }
            else {
                countLabel.getComponent(Label).string = "";
            }
        }
        // }
    }

    private IsNewRedPointPrefab(node: Node) {
        if (node.children.length > 0) {
            return true;
        }
        return false;
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }

    public Inactivate() {
        this.RemoveNotifiyListen();
        this.destroy();
    }

    public RemoveNotifiyListen() {
        GM.EventMgr.UnListen(this.listenList, this.listenCallback, this);
        for (const key in this.referenceMap) {
            GM.EventMgr.UnListen(this.referenceMap[key].listenList, this.referenceMap[key].listenCallback, this);
            this.referenceMap[key].RemoveNotifiyListen();
        }

        this.referenceMap = null;
    }

}
import { FightEventList } from "./FightEventList";

export type EventID = FightEventList | number | string;//监听ID，key值

type EventListenCB = (key: EventID, msgdata: any) => void//监听函数回调

interface IEventData {//监听数据
    id: EventID,
    cb: EventListenCB
    target?: any
}

/**
 * 监听管理，具有监听和发送功能。
 */
export default class FightEventMgr {
    private static _instance: FightEventMgr;
    public readonly EventList = FightEventList;
    private list: { [key: string]: IEventData[] } = {};

    public static get Instance(): FightEventMgr {
        if (!FightEventMgr._instance) {
            FightEventMgr._instance = new FightEventMgr();
        }
        return FightEventMgr._instance;
    }

    /**
     * 监听，监听由FightEventMgr.Emit发出的消息，不可以截获，所有监听者都能收到。
     * @param ids 监听列表
     * @param cb 回调函数
     * @param target 监听挂载对象,若挂载对象有值，则在挂载对象销毁时监听自动销毁
     */
    public Listen(ids: EventID[], cb: EventListenCB, target?: any) {
        ids.forEach(one => {
            if (!this.list[one]) {
                this.list[one] = [];
            }
            let data: IEventData = { id: one, cb: cb, target: target };
            if (FightEventMgr.IndexOf(data, this.list[one]) >= 0) {
                console.warn("FightEventMgr: listen repeated! id:" + one);
            }
            this.list[one].push(data);
        });
    }

    /**
     * 取消监听， 传入跟FightEventMgr.Listen函数一样的参数即可取消对应的监听。
     * @param ids  监听列表
     * @param cb 回调函数
     */
    public UnListen(ids: EventID[], cb: EventListenCB) {
        ids.forEach(one => {
            let data: IEventData = { id: one, cb: cb };
            this.DeleteEventData(data);
        });
    }

    /**
     * 取消所有监听
     */
    public destory() {
        FightEventMgr._instance = null;
    }

    /**
     * 立即发送消息，对应的监听都会受到消息
     * @param id 监听id
     * @param data 携带数据
     */
    public Emit(id: EventID, data?: any, cb?: Function) {
        let datas = this.list[id];
        if (datas) {
            let beginTimeAll = new Date().getTime();
            let invalidDatas = [];
            datas.forEach((one, index) => {
                if (!one.target || (one.target && !one.target.IsReMoved)) {
                    let beginTime = new Date().getTime();

                    //回调给监听者
                    one.cb(one.id, data);
                    let tookTime = new Date().getTime() - beginTime;
                    if (tookTime > 10) {//10毫秒耗时警告
                        console.warn(`[Violation Custom] '${id}' handlers took ${tookTime}ms`)
                    }
                } else {
                    if (one.target) {
                        //保存无效数据，稍后一并移除
                        invalidDatas.push(one);
                    }
                }
                if (index == datas.length - 1) {
                    cb && cb();
                }
            });
            let tookTimeAll = new Date().getTime() - beginTimeAll;
            if (tookTimeAll > 16) {//16毫秒耗时警告
                console.warn(`[Violation Custom] '${id}' all handlers took ${tookTimeAll}ms`)
            }

            //删除无效数据
            invalidDatas.forEach(one => {
                this.DeleteEventData(one);
            });
        }
        else {
            //console.warn("FightEventMgr: Emit,but no listener, id:" + id);
        }
    }

    private DeleteEventData(data: IEventData) {
        for (let index = 0; index < (this.list[data.id] || []).length; index++) {
            const element = this.list[data.id][index];
            if (data.id == element.id && data.cb == element.cb) {
                this.list[data.id].splice(index, 1);
                break;
            }
        }
    }

    private static IndexOf(data: IEventData, Datas: IEventData[]) {
        for (let index = 0; index < Datas.length; index++) {
            const element = Datas[index];
            if (data.id == element.id && data.cb == element.cb) {
                return index;
            }
        }
        return -1;
    }
} 
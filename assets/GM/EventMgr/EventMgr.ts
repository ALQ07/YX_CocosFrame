import { Component, Node, sys } from "cc";
import { DEBUG } from "cc/env";
import { EventList } from "./EventList";
import { IDataChange } from "../DataMgr/PlayerMgr/PlayerMgr";

export type EventID = EventList | number | string;//监听ID，key值

export type EventMsg = object | Readonly<IDataChange>;

type EventListenCB = (key: EventID, msgdata: EventMsg, changeList: any) => void//监听函数回调

interface IEventData {//监听数据
    id: EventID,
    cb: EventListenCB,
    target: Component | Node,
}

/**
 * 监听管理，具有监听和发送功能。
 */
export default class EventMgr {
    public readonly EventList = EventList;
    private list: { [key: string]: IEventData[] } = {};
    private emitCache: any = {};


    private static instance: EventMgr;

    protected constructor() { }

    public static getInstance(): EventMgr {
        if (!EventMgr.instance) {
            EventMgr.instance = new EventMgr();
        }
        return EventMgr.instance;
    }

    /**
     * 监听，监听由EventMgr.Emit发出的消息，不可以截获，所有监听者都能收到。
     * @param ids 监听列表
     * @param cb 回调函数
     * @param target 监听挂载对象，分两种情况：1.当target有值且为UIBase类型或子类型且无效时，监听自动销毁 2.无值，需要手动销毁。
     */
    public Listen(ids: EventID[], cb: EventListenCB, target: Component | Node) {
        ids.forEach(one => {
            if (!this.list[one]) {
                this.list[one] = [];
            }
            let data: IEventData = { id: one, cb: cb, target: target };
            if (EventMgr.IndexOf(data, this.list[one]) >= 0) {
                console.warn("EventMgr: listen repeated! id:" + one);
            }
            this.list[one].push(data);
        });
    }

    /**
     * 取消监听， 传入跟EventMgr.Listen函数一样的参数即可取消对应的监听。
     * @param ids  监听列表
     * @param cb 回调函数
     * @param target 监听挂载对象，分两种情况：1.当target有值且为UIBase类型或子类型且无效时，监听自动销毁 2.无值，需要手动销毁。
     */
    public UnListen(ids: EventID[], cb: EventListenCB, target: Component | Node) {
        ids.forEach(one => {
            let data: IEventData = { id: one, cb: cb, target: target };
            this.DeleteEventData(data);
        });
    }

    /**
     * 发送消息，对应的监听都会受到消息，如果一帧内有多个相同ID的消息，则只会发送最后一个
     * @param id 监听id
     * @param data 携带数据
     */
    public EmitDelay(id: EventID, data?: any) {
    }

    /**
     * 立即发送消息，对应的监听都会受到消息
     * @param id 监听id
     * @param data 携带数据
     */
    public Emit(id: EventID, data?: any, changeList?: any) {
        let datas = this.list[id];
        if (datas) {
            let beginTimeAll;
            if (DEBUG) {
                beginTimeAll = sys.now()
            }

            let invalidDatas = [];
            datas.forEach(one => {
                if (!one.target || EventMgr.IsVliadEgretDisPlayObject(one.target))//正常数据，触发回调
                {
                    let beginTime;
                    if (DEBUG) {
                        beginTime = sys.now()
                    }

                    //回调给监听者
                    one.cb(one.id, data, changeList);

                    if (DEBUG) {
                        let tookTime = sys.now() - beginTime;
                        if (tookTime > 10) {//10毫秒耗时警告
                            console.warn(`[Violation Custom] '${id}' handlers took ${tookTime}ms`)
                        }
                    }
                }
                else {
                    if (one.target) {
                        //保存无效数据，稍后一并移除
                        invalidDatas.push(one);
                    }
                }
            });

            if (DEBUG) {
                let tookTimeAll = sys.now() - beginTimeAll;
                if (tookTimeAll > 16) {//16毫秒耗时警告
                    console.warn(`[Violation Custom] '${id}' all handlers took ${tookTimeAll}ms`)
                }
            }

            //删除无效数据
            invalidDatas.forEach(one => {
                this.DeleteEventData(one);
            });
        }
        else {
            //console.warn("EventMgr: Emit,but no listener, id:" + id);
        }
    }

    private DeleteEventData(data: IEventData) {
        for (let index = 0; index < (this.list[data.id] || []).length; index++) {
            const element = this.list[data.id][index];
            if (data.id == element.id && data.cb == element.cb && data.target == element.target) {
                this.list[data.id].splice(index, 1);
                break;
            }
        }
    }

    private static IsVliadEgretDisPlayObject(obj: Component | Node): boolean {
        return obj.isValid
    }

    private static IndexOf(data: IEventData, Datas: IEventData[]) {
        for (let index = 0; index < Datas.length; index++) {
            const element = Datas[index];
            if (data.id == element.id && data.cb == element.cb && data.target == element.target) {
                return index;
            }
        }
        return -1;
    }
} 
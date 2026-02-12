import { Component, Node, director } from 'cc';
import GM from '../GM';
import { RedPointBase } from './RedPointBase';
export default class RedPointMgr {
    private static _instance: RedPointMgr;
    public static getInstance(): RedPointMgr {
        if (this._instance == null) {
            this._instance = new RedPointMgr();
        }
        return this._instance;
    }

    private delayLoadList: { redPointClass: new (id: number, parent: Node, data: any) => RedPointBase, redPointNode: Node, index: number, data: any }[] = [];

    private timeCount: number = 0;

    constructor() {

    }

    public init() {

    }

    /**
     * 延迟绑定红点处理函数
     */
    private DelayBind() {
        if (this.delayLoadList.length <= 0) {
            return;
        }
        const temp = this.delayLoadList.shift();
        if (temp.redPointNode && !temp.redPointNode.isValid) {
            return;
        }
        this.UnBind(temp.redPointNode);
        temp.redPointNode.active = true;
        const redPoint = temp.redPointNode.addComponent(temp.redPointClass);
        //redPoint.Startup(temp.index, null, temp.data);
    }

    /**
     * 通过updata函数实现每帧绑定红点得数量，从而分摊瞬间性能压力
     * @param dt 每帧时间长度
     */
    public Update(dt) {
        this.timeCount += dt;
        if (this.timeCount >= 0.02) {
            for (let i = 0; i < 10; i++) {
                this.DelayBind();
            }
            this.timeCount = 0;
        }

    }

    /**
     * 红点绑定, 一个红点对象上面只能绑定一个红点实例，多次绑定会顶替上一个实例
     * @param redPointClass RedPointList中的类型
     * @param redPointNode 红点Node对象
     * @param index 多例红点专用，用来确认红点的序号,单例红点填nil
     * @param data 传入红点实例中的参数, 这个数据会被所有子红点实例对象访问。
     *             ----假设 传入data为{solt = 1， index = 4}，则子节点中的访问方式为self.mdata.solt、self.mdata.index
     */
    public Bind(redPointClass: new (id: number, parent: Node, data: any) => RedPointBase, redPointNode: Node, index: number, data: any) {
        this.delayLoadList.push({
            redPointClass: redPointClass,
            redPointNode: redPointNode,
            index: index,
            data: data,
        });
        redPointNode.active = false;
    }

    /**
     * 
     * @param redPointNode 红点Node对象
     */
    public UnBind(redPointNode: Node,) {
        const scriptComponent = redPointNode.getComponent(RedPointBase);
        if (scriptComponent) {
            scriptComponent.Inactivate();
        }
    }

}

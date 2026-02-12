/**
 * ScrollViewLoadUtils的基础上专门为通用奖励界面设计的滑动列表显示
 */
import { _decorator, Component, instantiate, Node, NodePool } from 'cc';
import ScrollViewLoadUtils from '../../../../GM/Utils/ScrollViewLoadUtils';
import GM from '../../../../GM/GM';
const { ccclass, property } = _decorator;

const wait = (time: number) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve('ok')
        }, time * 1000)
    })
}

let isClosed: boolean = false

// 阻塞
const Blockage = () => {
    return new Promise((resolve, reject) => {
        setInterval(() => {
            if (!isClosed) {
                resolve('ok')
            }
        }, 500)
    })
}

@ccclass('AwardScrollViewLoadUtils')
export class AwardScrollViewLoadUtils extends Component {
    @property bAsync: boolean = false;//是否开启异步加载
    @property asyncCount: number = 1;//前面多少个不使用异步加载，适用于最快速的展示出前面的asyncCount个项
    @property asyncDeltaTime: number = 0.02;//异步加载间隔

    private loadcb: Function = null;
    private asyncIndexList: number[] = [];

    public seedNode: Node = null;

    public isQuickDo: boolean = false;  //是否快速显示所有item项
    private _isBlockage: boolean = false; //是否堵塞    

    private _poolNodes: Node[];
    public _firstPool: boolean = true;

    set isBlockage(blockage: boolean) {
        this._isBlockage = isClosed = blockage;
    }

    get isBlockage() {
        return this._isBlockage;
    }

    onLoad() {
        this.initPool();
        this.asyncCount = this.asyncCount != 0 ? this.asyncCount : 1;
        this.asyncDeltaTime = this.asyncDeltaTime > 1 ? 1 : this.asyncDeltaTime;
        //初始化种子节点
        if (this.node.children && this.node.children[0]) {
            this.seedNode = this.node.children[0];
            this.node.removeChild(this.seedNode);
        }
    }

    private initPool() {
        this._poolNodes = [];
    }

    protected onDestroy(): void {
        if (this._poolNodes) {
            this._poolNodes.length = 0;
        }
    }

    private clearLastLoad() {
        this.asyncIndexList = [];
        this.unschedule(this.AsyncLoadTimer);
    }

    /**
   * 
   * @param itemCount 个数
   * @param eachOneItemLoadCB 加载回调
   */
    Load(itemCount: number, eachOneItemLoadCB: (itemNode: Node, index: number) => void) {
        this.clearLastLoad();
        this.loadcb = eachOneItemLoadCB;
        //清除多余的节点
        if (itemCount < this.node.children.length) {
            let delCount = this.node.children.length - itemCount;
            for (let i = 0; i < delCount; i++) {
                const deleteNode = this.node.children[this.node.children.length - 1];
                console.warn('清除多余节点时存对象');
                this.saveToPool(deleteNode);
                this.node.removeChild(deleteNode);
                //deleteNode.destroy();
            }
        }

        //遍历加载
        for (let i = 0; i < itemCount; i++) {
            //console.log("xxxxxx",i, this.node.childrenCount - 1);
            if (this.bAsync && i >= this.asyncCount)//异步
            {
                this.LoadOneAsync(i);
            }
            else//同步
            {
                this.LoadOne(i);
            }
        }
        // this.schedule(this.AsyncLoadTimer, this.asyncDeltaTime);
        this.schedule(this.AsyncLoadTimer, 0.04);
    }

    private AsyncLoadTimer() {
        if (this.asyncIndexList.length > 0) {
            this.LoadOne(this.asyncIndexList[0]);
            this.asyncIndexList.splice(0, 1);
        }
        else {
            // if (this._onCompled) {
            //     this._onCompled = false;
            //     console.warn('全部加载完');
            //     GM.EventMgr.Emit('open_close');
            // }
            this.clearLastLoad();
        }
    }

    //异步加载第index项
    private LoadOneAsync(index: number) {
        this.asyncIndexList.push(index);
    }

    //加载第index项
    private async LoadOne(index: number) {
        if (this.isBlockage) {
            await Blockage()
        }

        if (!this.node) {
            return;
        }
        //console.warn('子节点数：', this.node.children.length - 1);
        if (index > this.node.children.length - 1)//补齐节点 
        {
            //console.warn('添加1', index);                       
            let node = instantiate(this.seedNode);
            //let node = this.getCreateNode();
            this.node.addChild(node);
            this.loadcb(node, index);
        }
        else {
            //console.warn('添加2', index);
            let node = instantiate(this.seedNode);
            //let node = this.getCreateNode();
            this.node.addChild(node);
            this.loadcb(node, index);
        }
    }

    private getNUms = 0;
    private getCreateNode() {
        let node;
        if (this._poolNodes.length == 0 || this._firstPool) {
            node = instantiate(this.seedNode);
            console.warn('创建时存一个到对象池');
            this.saveToPool(node);
        } else {
            this.getNUms++;
            node = this._poolNodes.shift();
        }
        return node;
    }

    private saveToPool(tempNode: Node) {
        if (this._poolNodes.indexOf(tempNode) === -1) {
            this._poolNodes.push(tempNode);
        }
    }

    removeNodes() {
        let children = this.node.children;
        let len = children.length;
        for (let i = 0; i < len; i++) {
            const element = children[i];
            if (element) {
                console.warn('重置时节点存进对象');
                this.saveToPool(element);
            }
        }

        console.warn('对象池的数量：' + this._poolNodes.length);
        console.warn('取数量：' + this.getNUms);
        this.getNUms = 0;
        this.node.removeAllChildren();

        // if (children.length > 0) {
        //     for (let key in children) {
        //         let child = children[key];
        //         if (child) {
        //             this._poolNodes.put(child);
        //             child.removeFromParent();
        //         }
        //     }
        // }
    }

    private _onCompled = false;
    public quickDo() { //立刻执行
        if (!this.isQuickDo) {
            //console.warn('真的快速执行');
            this.isQuickDo = true;
            this.asyncDeltaTime = 0.01;
            this.unschedule(this.AsyncLoadTimer);
            this._onCompled = true
            this.schedule(this.AsyncLoadTimer, this.asyncDeltaTime);
            return true;
        }
        return false;
    }
}



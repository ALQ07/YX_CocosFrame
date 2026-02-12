/**
 * ScrollViewLoadUtils 可辅助 ScrollView下的content的子项加载。
 * 可以在不用制作列表的子prefab的基础上进行动态加载。
 * 可以异步加载。
 */

import { _decorator, Component, instantiate, Node } from "cc";

const { ccclass, property, menu } = _decorator;

@ccclass
@menu("自定义脚本/ScrollViewLoadUtils")
export default class ScrollViewLoadUtils extends Component {

  @property bAsync: boolean = false;//是否开启异步加载
  @property asyncCount: number = 1;//前面多少个不使用异步加载，适用于最快速的展示出前面的asyncCount个项
  @property asyncDeltaTime: number = 0.02;//异步加载间隔

  private loadcb: Function = null;
  private asyncIndexList: number[] = [];

  public seedNode: Node = null;

  onLoad() {
    this.asyncCount = this.asyncCount != 0 ? this.asyncCount : 1;
    this.asyncDeltaTime = this.asyncDeltaTime > 1 ? 1 : this.asyncDeltaTime;
    //初始化种子节点
    if (this.node.children && this.node.children[0]) {
      this.seedNode = this.node.children[0];
      this.node.removeChild(this.seedNode);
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
        this.node.removeChild(deleteNode);
        deleteNode.destroy();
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
    this.schedule(this.AsyncLoadTimer, this.asyncDeltaTime);
  }

  private AsyncLoadTimer() {
    if (this.asyncIndexList.length > 0) {
      this.LoadOne(this.asyncIndexList[0]);
      this.asyncIndexList.splice(0, 1);
    }
    else {
      this.clearLastLoad();
    }
  }
  //异步加载第index项
  private LoadOneAsync(index: number) {
    this.asyncIndexList.push(index);
  }

  //加载第index项
  private LoadOne(index: number) {
    if (index > this.node.children.length - 1)//补齐节点
    {
      let node = instantiate(this.seedNode);
      this.node.addChild(node);
      this.loadcb(node, index);
    }
    else {
      this.loadcb(this.node.children[index], index);
    }
  }
}

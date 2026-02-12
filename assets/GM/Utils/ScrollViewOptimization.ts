// Learn TypeScript:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/typescript.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html

import { Component, Enum, rect, ScrollView, UITransform, v3, _decorator } from "cc";

// const { ccclass, property, menu, requireComponent } = _decorator;

// @ccclass
// @menu("自定义脚本/ScrollViewOptimization")
// @requireComponent(ScrollView)
// export default class ScrollViewOptimization extends Component {

//     // LIFE-CYCLE CALLBACKS:
//     @property()
//     itemFixedSize = true;
//     // onLoad () {}
//     _sv: ScrollView = null;
//     _con: Node = null;
//     _top: number = null;
//     _bottom: number = null;
//     _left: number = null;
//     _right: number = null;

//     start() {
//         //
//         this._sv = this.node.getComponent(ScrollView);
//         this._con = this._sv.content;
//         this._top = this._sv.node.getContentSize().height / 2;
//         this._bottom = -this._top;
//         this._right = -this._sv.node.getContentSize().width / 2;
//         this._left = -this._right;
//     }


//     update() {
//         let children = this._con.children;
//         if( children.length <= 0)
//         {
//             return;
//         }

//         let ItemSize = children[0].getContentSize();
//         let halfx = ItemSize.width / 2;
//         let halfy = ItemSize.height / 2;
//         let vTop = this._top + halfy;
//         let vBottom = this._bottom - halfy;
//         let vLeft = this._left - halfx;
//         let vRight = this._right + halfx;
//         children.forEach(one => {
//             if(!this.itemFixedSize)//非固定大小的项
//             {
//                 ItemSize = one.getContentSize();
//                 let halfx = ItemSize.width / 2;
//                 let halfy = ItemSize.height / 2;
//                 vTop = this._top + halfy;
//                 vBottom = this._bottom - halfy;
//                 vLeft = this._left - halfx;
//                 vRight = this._right + halfx;
//             }
//             let p = one.position.add(this._con.position);
//             if (p.x > vLeft && p.x < vRight) 
//             {
//                 if ("UI" !== one.group) 
//                 {
//                     one.group = "UI";
//                 }
//             }
//             else 
//             {
//                 if ("NoRender" !== one.group) 
//                 {
//                     one.group = "NoRender";
//                 }
//             }

//             if (p.y < vTop && p.y > vBottom) 
//             {
//                 if ("UI" !== one.group) 
//                 {
//                     one.group = "UI";
//                 }
//             }
//             else 
//             {
//                 if ("NoRender" !== one.group) 
//                 {
//                     one.group = "NoRender";
//                 }
//             }
//         });
//     }

//     // update (dt) {}
// }

const { ccclass, property, menu, requireComponent } = _decorator;

enum eRenderGroup {
  default = 0,
  noRender = 1
}

@ccclass
@menu("自定义脚本/ScrollViewOptimization")
@requireComponent(ScrollView)
export default class ScrollViewOptimization extends Component {

  @property({ type: Enum(eRenderGroup) })
  renderGroup: eRenderGroup = 0;
  @property({ type: Enum(eRenderGroup) })
  noRenderGroup: eRenderGroup = 0;

  public update(): void {
    let view = this.getComponent(ScrollView), /* mask = this.getComponent(Mask), */ size = this.node.getComponent(UITransform).contentSize;
    let orgin = this.node.getComponent(UITransform).convertToWorldSpaceAR(v3()), myrect = rect(orgin.x, orgin.y, size.width, size.height);
    for (const node of view.content.children) {
      let box = node.getComponent(UITransform).getBoundingBoxToWorld(), isVisible = myrect.containsRect(box) || myrect.intersects(box);
      node.layer = isVisible ? eRenderGroup[this.renderGroup] : eRenderGroup[this.noRenderGroup];
    }
  }
}

import { _decorator, Button, Component, instantiate, math, Node, ScrollView, Size, Sprite, tween, UITransform, Vec2, Vec3 } from 'cc';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CLoopScroll } from '../Common/CLoopScroll';
import { UISpearResearchItem } from './UISpearResearchItem';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;
/**枪械研究界面 */
@ccclass('UISpearResearch')
export class UISpearResearch extends Component {
    private attrExplainBtn: Node = null;
    private scvNode: Node = null;
    private seedNode: Node = null;
    private content: Node = null;
    private viewNode: UITransform = null;
    private selectBgNode: Node = null;
    private maskNode: Node = null;
    private maskSprite: UITransform;
    private spriteTransform: UITransform;

    private _seedHeight: number;
    private _unlockLv: number;
    private _lastY: number = 0;
    private _firstScroll: boolean = true;
    private _sum: number = 0;
    private _dataLen: number = 0;
    private _lineNum: number;
    private _originSelectBgH: number;
    private primHeight: number;
    private maskSpriteHeight: number;

    protected onLoad(): void {
        this.initNode();
        this.attrExplainBtn.on(Button.EventType.CLICK, this.openAttrTips, this);
        //this.scvNode.on(ScrollView.EventType.SCROLL_BEGAN, this.onScrollBegin, this)     
        this.scvNode.on(ScrollView.EventType.SCROLLING, this.SetBg, this);
        this._seedHeight = this.seedNode.getComponent(UITransform).height;
        this._originSelectBgH = this.selectBgNode.getComponent(UITransform).height;
        this.selectBgNode.active = false;       //先关掉   

    }

    start() {
        this.showUI();
        //  this.scvNode.getComponent(ScrollView).scrollToBottom();
        this.scrollRightPos();
    }

    update(deltaTime: number) {

    }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.attrExplainBtn = utils.getObj('attrExplainBtn', this.node);
        this.scvNode = utils.getObj('Content/ScrollView', this.node);
        this.seedNode = utils.getObj('view/content/item', this.scvNode);
        this.viewNode = utils.getObj('view', this.scvNode).getComponent(UITransform);
        this.content = utils.getObj('view/content', this.scvNode);
        this.primHeight = this.content.getPosition().y;
        this.selectBgNode = utils.getObj('view/mask/selectBg', this.scvNode);
        this.maskNode = utils.getObj('view/mask', this.scvNode);
        this.maskSprite = utils.getObj('view/spriteParent/Sprite', this.scvNode).getComponent(UITransform);
        this.maskSpriteHeight = this.maskSprite.height;
        this.spriteTransform = this.selectBgNode.getComponent(UITransform);
    }

    onScrollBegin(scv: ScrollView) {
        if (this._lastY === 0) {
            this._lastY = scv.getScrollOffset().y;
        }
    }

    onScrolling(scv: ScrollView) {
        let offset = scv.getScrollOffset();
        // if (this._firstScroll) {
        //     this._firstScroll = false;
        //     this._lastY = offset.y;
        // }  
        let spaceNum = offset.y - this._lastY;//Math.abs(offset.y - this._lastY);
        let abcSpaceNum = Math.abs(spaceNum);
        //console.log('spaceNum：' + spaceNum);

        let targetY = this.selectBgNode.getPosition().y + spaceNum;
        let isYang = this._sum > 0;

        if (targetY > 0) {
            targetY = 0;
            if (this._lastY - offset.y < 0) {
                this._sum += abcSpaceNum;
                console.log('累加');
            }
        } else {
            if (this._sum > 0 && this._lastY - offset.y > 0) {
                this._sum -= abcSpaceNum;
                console.log('累减');
            }
        }
        //console.log("this._sum的值：" + this._sum);
        if (this._sum <= 0 && !isYang) {
            this._sum = 0;
            console.log('去跟着移动');
            this.selectBgNode.setPosition(new Vec3(0, targetY, 0));
        }

        console.log('this._sum：' + this._sum);
        //this.selectBgNode.setPosition(new Vec3(0, targetY, 0)); 
        this._lastY = offset.y;
    }

    showUI() {
        let data = Object.values(excel.Spear_TechUp);
        this._dataLen = data.length;
        this._unlockLv = GM.player.spearTrainingList[0];
        this.seedNode.active = false;
        let cloop = this.scvNode.getComponent(CLoopScroll);
        cloop.setUpdateItem((itemData: any, itemNode: Node, index: number) => {
            itemNode.getComponent(UISpearResearchItem).initData(itemData, index, this._unlockLv);
        });
        cloop.updateData(data, null, false);
        GM.EventMgr.Listen([10750], (proto: number, data: any) => {
            if (data.code == 0) {      //激活成功
                //   let count = Math.floor(this.scvNode.getComponent(UITransform).height / this._seedHeight) - 4;
                let unlockLv: number = GM.player.spearTrainingList[0] + 2;
                if (unlockLv > 100) {
                    unlockLv = unlockLv + Math.floor(unlockLv / 100) + 1;
                }
                //  unlockLv += count;
                this.scvNode.getComponent(CLoopScroll).scrollToTaget(unlockLv);
                //  this.scheduleOnce(() => {
                this.SetBg(null, false);
                //     }, 0.1);
                //  this.SetBg(null, true);
            }
        }, this);
    }

    scrollRightPos() {
        // let temp: Node = CocosUtils.getInstance().getObj('view/content', this.scvNode);
        // let spaceNum = this._seedHeight * (this._unlockLv - 1)//this._seedHeight * (this._unlockLv - 1) + 150; 
        // let targetY = temp.getPosition().y - spaceNum;
        // let pos: Vec3 = temp.getPosition();
        // pos.y = targetY;
        // GM.EventMgr.Listen([10750], (proto: number, data: any) => {
        //     if (data.code == 0) {      //激活成功
        //         let unlockLv: number = GM.player.spearTrainingList[0];
        //         this.scvNode.getComponent(CLoopScroll).scrollToTaget(unlockLv);
        //     }
        // }, this);
        let unlockLv = this._unlockLv;
        if (unlockLv == 0) {
            //不需要移动
            this.SetBg(null, false);
            this.schedule(() => {
                this.selectBgNode.active = true;
            }, 0.1, 1)
            return;
        }
        // this.SetBg(null, true);
        let count = Math.floor(this.scvNode.getComponent(UITransform).height / this._seedHeight);
        if (unlockLv > count) {
            let unlockLv: number = GM.player.spearTrainingList[0] + 2;
            if (unlockLv > 100) {
                unlockLv = unlockLv + Math.floor(unlockLv / 100) + 1;
            }
            this.scvNode.getComponent(CLoopScroll).scrollToTaget(unlockLv);
            // if (unlockLv > 100) {
            //     unlockLv = unlockLv + Math.floor(unlockLv / 100) + 1;
            //     this.scvNode.getComponent(CLoopScroll).scrollToTaget(unlockLv);

            // }
        } else {
            this.scvNode.getComponent(CLoopScroll).scrollToTaget(unlockLv > 1 ? unlockLv + 2 : unlockLv);
        }
        // unlockLv += count;
        this.selectBgNode.active = false;
        //  this.selectBgNode.active = true;
        this.scheduleOnce(() => {
            this.selectBgNode.active = true;
            this.SetBg(null, false);
        }, 0.1)
        // //  tween(temp).to(5, { position: pos }).start();
        // // this.scvNode.getComponent(ScrollView).scrollTo(new Vec2(temp.getPosition().x, targetY), 0.1, true)
        // //this._lastY = 1354;
        // //this.selectBgNode.getComponent(UITransform).height = this._seedHeight * 0.7;
        // // let h = this.selectBgNode.getComponent(UITransform).height;
        // // let y = this.selectBgNode.getPosition().y;
        // //this.selectBgNode.setPosition(new Vec3(0, y - h + this._seedHeight * 0.7, 0));
        // this._lineNum = Math.abs(targetY - this._seedHeight * 0.7);

        // //设置选择背景图的初始位置        
        // //let lightNum = this._dataLen - this._unlockLv > 5 ? 0 : this._dataLen - this._unlockLv;
        // // let isTop = this._dataLen - this._unlockLv > 5 ? true : false;
        // // let num = this._dataLen - this._unlockLv;
        // // let value = isTop ? 200 : (num - 2) * this._seedHeight + 200; //(lightNum - 1) * this._seedHeight + 200;

        // let h = this.selectBgNode.getComponent(UITransform).height;
        // let value = 0;
        // let isMax = this._dataLen == this._unlockLv;
        // if (isMax) {
        //     value = h;
        // } else {
        //     if (this._unlockLv == 0) {
        //         value = 0;
        //     } else {
        //         let count = Math.ceil(h / this._seedHeight);
        //         let num = this._dataLen - this._unlockLv;
        //         let isTop = num < count;
        //         if (isTop) {
        //             if ((this._dataLen / 2) == this._unlockLv) {
        //                 value = 200;
        //             } else {
        //                 value = (count - num - 1) * this._seedHeight + 50;
        //             }
        //         } else {
        //             value = 200;
        //         }
        //     }
        // }

        // let y = this.selectBgNode.getPosition().y - h + value;
        // this.selectBgNode.setPosition(new Vec3(0, y, 0));
    }

    //设置背景图
    SetBg(scrollview: Node, animation: boolean = false): void {
        //增长的绝对值,去除描点相关
        let posY: number = -this.content.getPosition().y - this.viewNode.height / 2;
        let scrollviewNode = this.scvNode.getComponent(UITransform).height;
        let allLenth = posY + scrollviewNode;
        if (this.spriteTransform.height != scrollviewNode) {
            this.spriteTransform.height = scrollviewNode;
        }
        let maskY: number = 0;
        for (let i = 0; i < this.content.children.length; ++i) {
            let seedNode: Node = this.content.children[i];
            let seedNodeY: number = seedNode.getPosition().y;
            if (seedNodeY < 0) {
                //排除负数的影响
                continue;
            }


            if (seedNode.getChildByPath('obj/mask').active) {
                //找到的没激活的节点
                break;
            }
            if (seedNodeY > allLenth) {
                maskY = allLenth - posY;
                break;
            }
            maskY = seedNodeY - posY;
            if (i == this.content.children.length - 1) {
                //全屏图片
                maskY = allLenth - posY;
            }
        }
        //计算的绝对值设置高度
        let transform: UITransform = this.maskNode.getComponent(UITransform);
        if (maskY != 0) {
            maskY += 75;
        }
        if (animation) {
            let lerp = (a: number, b: number, t: number) => {
                return a + (b - a) * t;
            }
            let tmpSprite: UITransform = this.maskSprite;
            tween(transform).to(0.1, { height: maskY }, {
                onUpdate(target, ratio) {
                    transform.height = lerp(transform.height, maskY, ratio);
                    tmpSprite.node.setPosition(new Vec3(tmpSprite.node.position.x, transform.height, tmpSprite.node.position.z));
                },
            }).start();
        } else {
            transform.height = maskY;
        }
        if (maskY <= 0) {
            //没有开启
            this.maskSprite.node.active = false;
        } else {
            this.maskSprite.node.active = true;
            this.maskSprite.node.setPosition(new Vec3(this.maskSprite.node.position.x, transform.height, this.maskSprite.node.position.z));

        }
        // if (transform.height == 0) {
        //     //没有开启
        //     this.maskSprite.node.active = false;
        // } else {
        //     this.maskSprite.node.active = true;
        //     //sprite锚点和mask高度对其
        //     this.maskSprite.node.setPosition(new Vec3(this.maskSprite.node.position.x, transform.height, this.maskSprite.node.position.z));
        // }
    }
    openAttrTips() {
        GM.UIMgr.Open(UIEnum.UISpearAttrtips);
    }
}
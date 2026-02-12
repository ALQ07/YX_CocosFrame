import { _decorator, Button, Component, EventTouch, instantiate, Label, math, Node, NodeEventType, ScrollView, UITransform, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIWallSkinUpUIArg } from './UIWallSkinUp';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
const { ccclass, property } = _decorator;



const EVERYMOVE: number = 840;

@ccclass('UIWallSkin')
export class UIWallSkin extends Component {

    private skinName: Node;//皮肤名称
    private xingji: Node;//星级
    private xing: Node;//星
    private wallLifeNum: Node;//防线耐久加成
    private rightBtn: Node;//右按钮
    private leftBtn: Node;//左按钮
    private uplockNeedNum: Node;//升级需要材料文本
    private skinList: Node;//皮肤列表 底部导航
    private skinListItem: Node;//皮肤列表item
    private slideshowList: Node;//皮肤轮播图列表
    private slideshowItem: Node;//皮肤轮播图列表item
    private sildeShow: Node; //皮肤轮播图Banner
    private sildeShowScroll: ScrollView;//皮肤轮播图Scrollview
    private lockBtn: Node;//解锁按钮
    private tipBtn: Node;//技能描述
    private skillNameLable: Node;//技能名字
    private skillDescLable: Node;//技能描述
    private unlodeBtn: Node;//装备/卸下按钮
    private unlodeBtnDesc: Node;//按钮的文本描述
    private skillIconBtn: Node;//技能图标

    private upgrade: Node;//升级按钮
    private locktext: Node;//是否解锁的描述

    private startX: number = 0; // 存储滑动开始时的水平偏移量
    private isPostion: number = 0; //初始下标 为1
    private listLength: number = 0; //列表长度



    protected onLoad(): void {
        this.initNode();
    }

    initNode() {
        this.skinName = this.node.getChildByPath("Top/titlebg/SkinName");
        this.xingji = this.node.getChildByPath("Top/titlebg/xingji");
        this.xing = this.node.getChildByPath("Top/titlebg/xingji/xing");
        this.wallLifeNum = this.node.getChildByPath("Top/titlebg/AttrList/Attr1/Num");
        this.rightBtn = this.node.getChildByPath("SkinShow/R");
        this.leftBtn = this.node.getChildByPath("SkinShow/L");
        this.uplockNeedNum = this.node.getChildByPath("LockDesc/costbg/num");
        this.skinList = this.node.getChildByPath("Skinlist/ScrollView/view/content");
        this.skinListItem = this.node.getChildByPath("Skinlist/ScrollView/view/content/item");
        this.slideshowList = this.node.getChildByPath("Slideshow/view/content");
        this.slideshowItem = this.node.getChildByPath("Slideshow/view/content/item");
        this.sildeShow = this.node.getChildByName("Slideshow");
        this.sildeShowScroll = this.sildeShow.getComponent(ScrollView);
        this.lockBtn = this.node.getChildByPath("LockDesc/btn_lock");
        this.locktext = this.node.getChildByPath("LockDesc/Label");
        this.unlodeBtn = this.node.getChildByPath("LockDesc/btn_unload");
        this.upgrade = this.node.getChildByPath("LockDesc/btn_upgrade");
        this.skillIconBtn = this.node.getChildByPath("LockDesc/SkillIcon");
        this.tipBtn = this.node.getChildByPath("tip");
        this.skillNameLable = this.node.getChildByPath("tip/tips/LabelGroup/Label1");
        this.skillDescLable = this.node.getChildByPath("tip/tips/LabelGroup/Label2");
        this.unlodeBtnDesc = this.node.getChildByPath("LockDesc/btn_unload/desc");
    }

    start() {

        this.initSkinList();
        this.initSildeShow();
        this.initListen();
        this.initClick();
        this.postionMove();


    }

    initClick() {
        this.tipBtn.on(Button.EventType.CLICK, () => {
            this.tipBtn.active = false;
        });
        this.skillIconBtn.on(Button.EventType.CLICK, () => {
            this.tipBtn.active = true;
        });
        //装备或卸下按钮
        this.unlodeBtn.on(Button.EventType.CLICK, () => {
            let isSkinData = Object.values(excel.Wall_WallSkin)[this.isPostion];
            let wallSkinInfo = GM.player.wallSystem.wallInfo;

            let id: number = 0;
            if (wallSkinInfo.skinId != 0 && isSkinData.ID == wallSkinInfo.skinId) {
                //当前已装备
                id = 0;
            } else {
                id = isSkinData.ID;
            }


            GM.Network.SendMsg(12703, { skinId: id }, (proto, data: any) => {
                if (data.code == 0) {
                    this.postionMove();
                } else {
                    Utils.ShowTip("" + data.code);
                }
            }, this);
        });

        //升星按钮
        this.upgrade.on(Button.EventType.CLICK, () => {
            let isSkinData = Object.values(excel.Wall_WallSkin)[this.isPostion];
            // if ((GM.player.bagMap[isSkinData.Cost[0][0]]?.itemNum ?? 0) >= isSkinData.Cost[0][1]) {
            //     GM.Network.SendMsg(12702, { skinId: isSkinData.ID }, (proto, data: any) => {
            //         if (data.code == 0) {
            //             this.skinList.children[this.isPostion].getChildByName("lock").active = false;
            //         }
            //     }, this);
            // } else {
            //     Utils.ShowTip("材料不足");
            // }


            GM.UIMgr.Open(UIEnum.UIWallSkinCoatTip, {
                skinId: isSkinData.ID,
                callBack: () => {
                    this.postionMove();
                }
            } as UIWallSkinUpUIArg);


        });

        //点击激活按钮
        this.lockBtn.on(Button.EventType.CLICK, () => {
            let isSkinData = Object.values(excel.Wall_WallSkin)[this.isPostion];
            if ((GM.player.bagMap[isSkinData.Cost[0][0]]?.itemNum ?? 0) >= isSkinData.Cost[0][1]) {
                GM.Network.SendMsg(12702, { skinId: isSkinData.ID }, (proto, data: any) => {
                    if (data.code == 0) {
                        this.skinList.children[this.isPostion].getChildByName("lock").active = false;
                        this.postionMove();
                        GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                            itemId: isSkinData.ID,
                            lastChangeId: null,
                            curChangeId: null,
                            pageIndex: SuccessPageIndex.wallSkin,
                        } as UIGreatItemRiseSuccessUIarg)
                    }
                }, this);
            } else {
                Utils.ShowTip("材料不足");
            }
        });
    }


    //初始化皮肤列表
    initSkinList() {

        this.skinList.removeAllChildren();
        this.slideshowList.removeAllChildren();
        this.listLength = Object.values(excel.Wall_WallSkin).length;
        let wallSkinMap = GM.player.wallSystem.wallSkinMap;
        let wallSkinInfo = GM.player.wallSystem.wallInfo;


        Object.values(excel.Wall_WallSkin).forEach((it, index) => {
            //皮肤底部导航
            let copyskinListItem = this.skinList.children[index];
            if (!copyskinListItem) {
                copyskinListItem = instantiate(this.skinListItem);
                this.skinList.addChild(copyskinListItem);
            }
            if (index == 0) {
                copyskinListItem.getChildByName("selected").active = true;
            }

            copyskinListItem.on(Button.EventType.CLICK, () => {
                this.isPostion = index;
                this.postionMove();
            });

            //皮肤轮播图
            let copyslideshowItem = this.slideshowList.children[index];
            if (!copyslideshowItem) {
                copyslideshowItem = instantiate(this.slideshowItem);
                this.slideshowList.addChild(copyslideshowItem);
            }

            if (wallSkinMap[it.ID]) {
                this.skinList.children[index].getChildByName("lock").active = false;
            }

            if (wallSkinInfo.skinId == it.ID) {
                this.isPostion = index;
            }

        });
    }

    initSildeShow() {


        //初始化滑动事件
        this.sildeShowScroll.node.on(NodeEventType.TOUCH_START, (event: EventTouch) => {
            this.startX = event.getLocationX();
        });


        this.sildeShowScroll.node.on(NodeEventType.TOUCH_END, (event: EventTouch) => {
            //当前位置
            let posX: number = event.getLocationX();;
            let interval: number = Math.abs(this.startX - posX);
            if (interval > 5) {
                //滑动特定距离
                if (this.startX < posX) {
                    //左移
                    if (this.isPostion > 0) {
                        this.isPostion--;
                        this.postionMove();
                    }
                }
                if (this.startX > posX) {
                    //右移
                    if (this.isPostion < this.listLength - 1) {
                        this.isPostion++;
                        this.postionMove();
                    }
                }
                return;
            }
            //恢复到初始
            this.postionMove();
        });
        this.sildeShowScroll.node.on(NodeEventType.TOUCH_CANCEL, (event: EventTouch) => {
            let posX: number = event.getLocationX();;
            console.log('松开');
            console.log(posX);
            let interval: number = Math.abs(this.startX - posX);
            if (interval > 5) {
                //滑动特定距离
                if (this.startX < posX) {
                    //左移
                    if (this.isPostion > 0) {
                        this.isPostion--;
                        this.postionMove();
                    }
                }
                if (this.startX > posX) {
                    //右移
                    if (this.isPostion < this.listLength - 1) {
                        this.isPostion++;
                        this.postionMove();
                    }
                }
                return;
            }
            //恢复到初始
            this.postionMove();
        }, this);

        this.leftBtn.on(Button.EventType.CLICK, () => {
            if (this.isPostion > 0) {
                this.isPostion--;
                this.postionMove();
            }
        });

        this.rightBtn.on(Button.EventType.CLICK, () => {
            if (this.isPostion < this.listLength - 1) {
                this.isPostion++;
                this.postionMove();
            }
        });


    }



    // 调用此方法以滚动到目标节点的位置  
    postionMove() {

        //设置顶部信息
        let isSkinData = Object.values(excel.Wall_WallSkin)[this.isPostion];
        this.skinName.getComponent(Label).string = isSkinData.Name;
        let wallSkinMap = GM.player.wallSystem.wallSkinMap;
        let wallSkinInfo = GM.player.wallSystem.wallInfo;

        //升级消耗
        this.uplockNeedNum.getComponent(Label).string = "" + (GM.player.bagMap[isSkinData.Cost[0][0]]?.itemNum ?? 0) + "/" + isSkinData.Cost[0][1];

        //设置左右按钮显示隐藏
        this.leftBtn.active = this.isPostion == 0 ? false : true;
        this.rightBtn.active = this.isPostion == this.listLength - 1 ? false : true;

        //条目选择设置
        this.skinList.children.forEach((it, index) => {
            this.skinList.children[index].getChildByName("selected").active = false;
        });
        this.skinList.children[this.isPostion].getChildByName("selected").active = true;
        this.xingji.removeAllChildren();
        //判断当前皮肤是否已经解锁
        if (wallSkinMap[isSkinData.ID]) {
            this.skinList.children[this.isPostion].getChildByName("lock").active = false;
            let isSkin = wallSkinMap[isSkinData.ID];

            for (let i = 0; i < isSkin.star; i++) {
                let copyxing = instantiate(this.xing);
                this.xingji.addChild(copyxing);
            }
            this.lockBtn.active = false;
            this.unlodeBtn.active = true;
            this.upgrade.active = true;
            this.locktext.getComponent(Label).string = "已获得以下技能";
            this.wallLifeNum.getComponent(Label).string = "" + excel.Wall_WallSkinUp[isSkin.starId].SkinAttr[0][1];

            if (excel.Wall_WallSkinUp[isSkin.starId + 1]) {
                this.upgrade.getChildByName("desc").getComponent(Label).string = "升星";
                this.upgrade.getComponent(Button).interactable = true;
            } else {
                this.upgrade.getChildByName("desc").getComponent(Label).string = "已满级";
                this.upgrade.getComponent(Button).interactable = false;
            }

        } else {
            let copyxing = instantiate(this.xing);
            this.xingji.addChild(copyxing);
            this.lockBtn.active = true;
            this.unlodeBtn.active = false;
            this.upgrade.active = false;
            this.locktext.getComponent(Label).string = "解锁后获得技能";
            this.wallLifeNum.getComponent(Label).string = "500";
        }

        let skillId = excel.Wall_WallSkin[isSkinData.ID].Skill[0][0];
        //技能描述
        let sikllData = excel.Skill_Skill[skillId];
        this.skillNameLable.getComponent(Label).string = sikllData.Name;
        this.skillDescLable.getComponent(Label).string = sikllData.Desc;

        //判断当前皮肤是否已经装备
        if (wallSkinInfo.skinId == isSkinData.ID) {
            this.unlodeBtnDesc.getComponent(Label).string = "卸下";
        } else {
            this.unlodeBtnDesc.getComponent(Label).string = "装备";
        }


        //滑动
        let visibleSize = this.slideshowList.getComponent(UITransform).width;


        let scrollOffsetX = EVERYMOVE * this.isPostion / (visibleSize - 1080);

        // 创建一个新的 Vec2 对象，只修改 x 坐标的值  
        let newPosition = new math.Vec2(scrollOffsetX, 0);
        // 滚动到目标位置  
        this.sildeShowScroll.scrollTo(newPosition, 0.5, true); // 0.5 秒内完成滚动，使用缓动  
    }


    initListen() {
        GM.EventMgr.Listen(['player.bagMap.*', 'player.bagMap.*.itemNum'], () => {
            this.postionMove();
        }, this);
    }



    update(deltaTime: number) {

    }



}



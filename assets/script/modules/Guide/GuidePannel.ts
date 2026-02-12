import { _decorator, BlockInputEvents, Button, Component, instantiate, Label, Mask, Node, sp, UITransform, Vec3, EventTouch, CCInteger, Graphics, RichText } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
import { EventList } from '../../../GM/EventMgr/EventList';
import { UICore } from '../Core/UICore';
import Fighting from 'db://assets/plugin/Fighting/Fighting';
const { ccclass, property } = _decorator;

@ccclass('GuidePannel')
export class GuidePannel extends Component {
    private MaskBgPos: Vec3;
    // @property({ tooltip: 'UI节点', type: Node })
    // private UINode: Node = null;
    @property({ tooltip: "引导ID列表", type: [CCInteger] })
    private guideIds: number[] = [];
    private canClick: boolean = true;
    private optionMap: { [key: string]: { index: number, key: string }[] } = {};
    private funcMap: { [key: string]: Function[] } = {};
    private showList: number[] = [];
    private current: number = 0;
    private countDown: number = 0;
    private stopCallback: () => void;
    // private finger_prefab: Node;
    // private txt_prefab: Node;

    protected onLoad(): void {
        // 为被阻止循环调用的引导，添加监听来重置状态
        const keys = Object.keys(GM.GuideMgr.repeatGuideConfig).map(key => parseInt(key));
        GM.EventMgr.Listen(keys, (key, data) => {
            GM.GuideMgr.repeatGuideConfig[key].forEach(id => {
                GM.GuideMgr.guideMap[id].state = false;
            })
        }, this);
        const finger = this.node.getChildByPath('finger');
        //this.finger_prefab = instantiate(finger);
        this.MaskBgPos = instantiate(finger.getChildByPath('btn_mask/Bg').worldPosition);
        //finger.destroy();
        // const txt = this.node.getChildByPath('txt');
        //this.txt_prefab = instantiate(txt);
        //txt.destroy();
        this.node.active = false;
        this.node.children.forEach(item => {
            item.active = false;
        });

        // GM.EventMgr.Listen([EventList.UI_TYPE_UI_CLOSE, EventList.UI_TYPE_UI_OPEN], () => {
        //     this.ShowGuide();
        // }, this);

        GM.GuideMgr.showPanels[this.node.uuid] = this.node;
        GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
        this.init();
    }

    init() {
        this.guideIds.forEach((id) => {
            try {
                const guide = excel.guide_guide[id];
                // 如果未完成过
                if (!GM.GuideMgr.guideMap[guide.ID].state) {
                    this.optionMap[guide.ID] = this.MakeCondition(guide);
                    this.funcMap[guide.ID] = this.MakeFunction(guide);
                    GM.EventMgr.Listen([...(this.optionMap[guide.ID].map(item => item.key)), EventList.GUIDE_RECHECK, 'player.guideSystem.guideMap.*.guideState'], () => {
                        this.checkGuide(guide);
                    }, this);
                    this.checkGuide(guide);
                }
            } catch (e) {
                console.error(`guideId:${id}`, e);
            }
        });
    }

    checkGuide(guide: excel.Iguide_guideRow) {
        let state = !GM.GuideMgr.guideMap[guide.ID].state;
        for (let i = 0; i < this.optionMap[guide.ID].length; i++) {
            const item = this.optionMap[guide.ID][i];
            state = state && this.funcMap[guide.ID][item.index](item.index, item.key, guide);
            if (!state) {
                break;
            }
        }
        // 所有条件满足加入显示列表
        if (state) {
            this.showList.push(guide.ID);
            this.ShowGuide();
        } else {
            this.HideGuide(guide.ID);
        }
    }

    MakeCondition(guide: excel.Iguide_guideRow) {
        const option_all = [];
        for (let index = 0; index < guide.options_type.length; index++) {
            const type = guide.options_type[index];
            const param = guide.options_params[index];
            // // 类型-1-UI
            // if (type == 1) {
            //     option_all.push({ index: index, key: EventList.UI_TYPE_UI_CLOSE });
            //     option_all.push({ index: index, key: EventList.UI_TYPE_UI_OPEN });
            // }
            // 类型-2-数据
            if (type == 2) {
                option_all.push({ index: index, key: param });
            }
            // 类型-3-协议
            if (type == 3) {
                option_all.push({ index: index, key: param });
            }
            // 类型-4-有交互节点
            if (type == 4) {
                option_all.push({ index: index, key: EventList.GUIDE_NODE_READY });
            }
            // 类型-5-有触发器
            if (type == 5) {
                option_all.push({ index: index, key: EventList.GUIDE_RECHECK });
            }
        }
        return option_all;
    }

    MakeFunction(guide: excel.Iguide_guideRow) {
        //类型-1-UI
        const funcMap: { [key: number]: Function } = {
            // 1: (index: number, key: string, guide: excel.Iguide_guideRow) => {
            //     const param = guide.options_params[index];
            //     const top = GM.UIMgr.getTopUI();
            //     return param == top?.name;
            // },
            // 类型-2-数据
            2: (index: number, key: string, guide: excel.Iguide_guideRow) => {
                const param = guide.options_params[index];
                const value = guide.options_values[index];
                const check = guide.option_check[index];
                const nowData = GM.DataMgr.PlayerMgr.player.getPathData(key);
                let state = false;
                if (key == param) {
                    state = true;
                    nowData.forEach(one => {
                        switch (check) {
                            case "=":
                                state = state && one == value;
                                break;

                            case ">=":
                                state = state && one >= value;
                                break;

                            case "<=":
                                state = state && one <= value;
                                break;

                            case ">":
                                state = state && one > value;
                                break;

                            case "<":
                                state = state && one < value;
                                break;

                            default:
                                state = false;
                        }
                    });
                }

                return state;
            },
            // 类型-3-协议
            3: (index: number, key: string, guide: excel.Iguide_guideRow) => {
                const param = guide.options_params[index];
                return key == param;
            },
            // 类型-4-有交互节点
            4: (index: number, key: string, guide: excel.Iguide_guideRow) => {
                const node = GM.GuideMgr.guideMap[guide.ID].node;
                return node !== null && node.isValid;
            },
            // 类型-5-有触发器
            5: (index: number, key: string, guide: excel.Iguide_guideRow) => {
                const boot = GM.GuideMgr.guideMap[guide.ID].boot;
                return boot;
            },
        }

        const retFuncs = [];
        guide.options_type.forEach((option, index) => {
            retFuncs.push(funcMap[guide.options_type[index]]);
        });

        return retFuncs;
    }

    ShowGuide() {
        console.log(`ShowGuide1`);
        const current = this.showList.sort((a, b) => {
            const guide_a = excel.guide_guide[a];
            const guide_b = excel.guide_guide[b];
            return guide_a.isMust !== guide_b.isMust ? guide_b.isMust - guide_a.isMust : guide_b.sort - guide_a.sort;
        })[0];

        if (!current || this.current === current) {
            return;
        }
        console.log(`ShowGuide2-` + current);
        this.current = current ? current : 0;
        //this.node.destroyAllChildren();
        // this.unscheduleAllCallbacks();
        // this.scheduleOnce(() => {
        console.log(`ShowGuide3-` + current);
        const guide = excel.guide_guide[current];
        if (guide) {
            console.log(`ShowGuide4-` + current);
            this.node.active = true;
            GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
            console.log(`${Utils.getNowTime()} show guide ${current}`);
            this.countDown = 0;
            if (guide.guide_mode == 1) {
                this.showFinger(guide);
            } else if (guide.guide_mode == 2) {
                this.showTxtContent(guide);
            }
        } else {
            this.node.active = false;
            GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
        }
        // }, 0.01);
        // const current = this.showList.sort((a, b) => {
        //     const guide_a = excel.guide_guide[a];
        //     const guide_b = excel.guide_guide[b];
        //     return guide_a.isMust !== guide_b.isMust ? guide_b.isMust - guide_a.isMust : guide_b.sort - guide_a.sort;
        // })[0];
        // if (this.current === current) return;
        // this.node.destroyAllChildren();
        // this.unscheduleAllCallbacks();
        // if (current) {
        //     this.current = current;
        //     this.scheduleOnce(() => {
        //         const guide = excel.guide_guide[current];
        //         if (guide) {
        //             this.node.active = true;
        //             GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
        //             console.log(`${Utils.getNowTime()} show guide ${current}`);
        //             if (guide.guide_mode == 1) {
        //                 this.showFinger(guide);
        //             } else if (guide.guide_mode == 2) {
        //                 this.showTxtContent(guide);
        //             }
        //         } else {
        //             this.node.active = false;
        //             GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
        //             this.current = 0;
        //         }
        //     }, 0.1);
        // } else {
        //     this.node.active = false;
        //     GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
        //     this.current = 0;
        // }
    }

    HideGuide(guideId: number) {
        this.showList = this.showList.filter(one => one !== guideId);
        this.ShowGuide();
    }

    showFinger(guide: excel.Iguide_guideRow) {
        // const finger = instantiate(this.finger_prefab);
        // finger.active = true;
        // this.node.addChild(finger);
        if (guide.ID == 10201) {
            //默认打开豆兵界面
            GM.EventMgr.Emit("CoreChangePage", { Index: 1 });
            UICore.pageIndex = 1;
        }
        if (guide.offset.length > 0) {
            let txt: Node = null;
            let TxtContnt: RichText = null;
            txt = this.node.getChildByName("txt2");
            txt.getChildByName("Bg").active = false;
            txt.active = true;
            TxtContnt = txt.getChildByPath('bg/content/rd_txt_content').getComponent(RichText);
            TxtContnt.string = guide.text;
            let pos: Node = txt.getChildByPath('bg');
            pos.setPosition(guide.offset[0], guide.offset[1]);
            if (guide.model == 3) {
                //不显示模型
                txt.getChildByPath("bg/player").active = false;
            } else {
                txt.getChildByPath("bg/player").active = true;

            }
        }
        const finger = this.node.getChildByName("finger");
        finger.active = true;
        const FingerMaskBg = finger.getChildByPath('btn_mask/Bg');
        const BtnMask = finger.getChildByPath('btn_mask');
        const FingerAnimation = finger.getChildByPath('reminder_animation').getComponent(sp.Skeleton);
        if (!guide.isMust) {
            FingerMaskBg.active = false;
            BtnMask.getComponent(Mask).enabled = false;
            BtnMask.getComponent(Graphics).enabled = false;
            FingerMaskBg.getComponent(BlockInputEvents).enabled = false;
            finger.off(Node.EventType.TOUCH_START);
            finger.on(Node.EventType.TOUCH_START, (event: EventTouch) => {
                event.preventSwallow = true;
                this.toPass(guide.ID);
            }, this);
        } else {
            FingerMaskBg.active = true;
            BtnMask.getComponent(Mask).enabled = true;
            BtnMask.getComponent(Graphics).enabled = true;
            FingerMaskBg.getComponent(BlockInputEvents).enabled = true;
        }
        const TargetNode: Node = GM.GuideMgr.guideMap[guide.ID].node;
        //   FingerAnimation.setSkin('default');
        //  FingerAnimation.setAnimation(0, 'animation', true);
        FingerAnimation.node.off(Button.EventType.CLICK)
        FingerAnimation.node.on(Button.EventType.CLICK, (event: EventTouch) => {
            this.toPass(guide.ID, () => {
                TargetNode.emit(Button.EventType.CLICK);
                TargetNode.getComponent(Button).clickEvents.forEach(one => {
                    one.emit([event]);
                })
            });
        }, this);
        this.stopCallback = () => {
            TargetNode.emit(Button.EventType.CLICK);
            TargetNode.getComponent(Button).clickEvents.forEach(one => {
                one.emit([]);
            })
            this.toPass(guide.ID);
        }
        this.unscheduleAllCallbacks();
        this.schedule(() => {
            if (!TargetNode || !TargetNode.isValid) {
                return;
            }
            BtnMask.worldPosition = TargetNode.worldPosition;
            BtnMask.getComponent(UITransform).contentSize = TargetNode.getComponent(UITransform).contentSize;
            FingerMaskBg.worldPosition = this.MaskBgPos;
            FingerAnimation.node.worldPosition = TargetNode.worldPosition;
            FingerAnimation.node.getComponent(UITransform).contentSize = TargetNode.getComponent(UITransform).contentSize;
            FingerAnimation.node.getComponent(UITransform).anchorPoint = TargetNode.getComponent(UITransform).anchorPoint;
        }, 0.1, 100, 0.01);
    }

    showTxtContent(guide: excel.Iguide_guideRow) {
        //const txt = instantiate(this.txt_prefab);
        let txt: Node = null;
        let TxtContnt: RichText = null;
        if (guide.offset.length > 0) {
            txt = this.node.getChildByName("txt2");
            txt.active = true;
            txt.getChildByName("Bg").active = true;
            TxtContnt = txt.getChildByPath('bg/content/rd_txt_content').getComponent(RichText);
            let pos: Node = txt.getChildByPath('bg');
            pos.setPosition(guide.offset[0], guide.offset[1]);
        } else {
            txt = this.node.getChildByName("txt");
            txt.active = true;
            //this.node.addChild(txt);
            // const TxtClick = txt.getChildByPath('click');
            TxtContnt = txt.getChildByPath('content/rd_txt_content').getComponent(RichText);
            if (guide.model == 1) {
                //主角
                txt.getChildByPath("player").active = true;
                txt.getChildByPath("douzi").active = false;
            } else {
                txt.getChildByPath("player").active = false;
                txt.getChildByPath("douzi").active = true;
            }
        }

        txt.off(Node.EventType.TOUCH_START);
        txt.on(Node.EventType.TOUCH_START, () => {
            if (TxtContnt.string.length === guide.text.length) {
                this.toPass(guide.ID);
            } else {
                this.unscheduleAllCallbacks();
                TxtContnt.string = guide.text;
            }
        });
        this.stopCallback = () => {
            this.unscheduleAllCallbacks();
            TxtContnt.string = guide.text;
            this.toPass(guide.ID);
        }
        if (guide.text.length > 0) {
            TxtContnt.string = '';
            let index = 0, richText = Utils.ResizableRichText(guide.text);
            this.schedule(() => {
                TxtContnt.string = richText.resize(++index);
                if (index >= richText.length) {
                    this.unscheduleAllCallbacks();
                    return;
                }
            }, 0.06);
        }
    }

    toPass(guidId: number, cback?: Function) {
        if (this.canClick && !GM.GuideMgr.guideMap[guidId].state) {
            this.canClick = false;
            this.countDown = 0;
            this.stopCallback = null;
            GM.GuideMgr.passGuide(guidId, () => {
                this.node.active = false;
                this.node.children.forEach(item => {
                    item.active = false;
                });
                this.canClick = true;
                if (cback) {
                    cback();
                }
            });
        }
    }
    protected update(dt: number): void {
        this.countDown += dt;
        if (this.countDown >= 60) {
            //帮助用户完成引导
            if (this.stopCallback) {
                //存在关闭引导回调
                this.stopCallback();
                this.stopCallback = null;
                //只需要触发一次
            }
        }
    }
    protected onDestroy(): void {
        GM.GuideMgr.showPanels[this.node.uuid] = null;
        GM.EventMgr.Emit(EventList.GUIDE_PANNELS_CHANGE);
    }
}
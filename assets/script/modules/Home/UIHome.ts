import { Button, CurveRange, Input, input, isValid, macro } from 'cc';
import { _decorator, Component, Node } from 'cc';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIHorseRaceLamp } from '../Common/HouseRaceLamp/UIHorseRaceLamp';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import { PlayerInfo } from '../PlayerInfo/PlayerInfo';
import { PB_t_partnerPush } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_partnerPush';
import { UIPlayerFuctionUnlockUIarg } from '../PlayerInfo/UIPlayerFuctionUnlock';
import { UIPlayerLevelUpUIArg } from '../PlayerInfo/UIPlayerLevelUp';
import { fightUp } from '../LvUpeffect/fightUp';
import { UIFightResult } from '../Fight/UIFightResult';
import { UIMain } from './UIMain';
const { ccclass, property } = _decorator;

@ccclass('UIHome')
export class UIHome extends Component {
    private tabNode: Node = null;
    private PlayerNode: Node;
    public lvUpPageQueue = null;
    static isHorseRaceLamp = false

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    initNode() {
        this.tabNode = this.node.getChildByPath('BtnPannel/Layout');
        this.PlayerNode = this.node.getChildByPath('PlayerInfo');
    }
    InitInviteListen(): void {
        //计算随机事件是否时间到了
        //  this.schedule(this.InitRandomCountDown, 1, macro.REPEAT_FOREVER);
        //打开邀请监听
        GM.UIMgr.Open(UIEnum.UIInviteTip);
        GM.EventMgr.Listen([110], (proto, data: any) => {
            if (!data.partnerInfo) {
                //没有邀请
                return;
            }
            if (data.op == 0) {
                //关卡邀请
                //拒绝或者催促提示
                let partnerPush: PB_t_partnerPush = data.partnerInfo;
                if (partnerPush.isOk == 0) {
                    //拒绝
                    Utils.ShowTip(excel.Message_mes[200001].message_zh_CN.replace('%s', partnerPush.partner.fName));
                    return;
                }
                if (partnerPush.isOk == -3) {
                    //催促
                    Utils.ShowTip(excel.Message_mes[200004].message_zh_CN);
                }
            }
        }, this)
        //打开升级监听
        GM.EventMgr.Listen(['player.playerInfo.level'], (proto, data: any) => {
            let beforeLv: number = Number(data.old);
            let afterLv: number = Number(data.new);
            //没有功能开放
            this.scheduleOnce(() => {
                if (GM.UIMgr.FindByClass(UIFightResult)) {
                    this.lvUpPageQueue = this.lvUpOpen.bind(this, beforeLv, afterLv);
                } else {
                    this.lvUpOpen(beforeLv, afterLv);
                }
            }, 0.01);
            // let functionRow: excel.IFuction_functionRow[] = [];
            // Object.values(excel.Fuction_function).forEach((item) => {
            //     if (item.condition[0] == 1) {
            //         if (item.condition_num[0] > beforeLv && item.condition_num[0] <= afterLv && item.is_regular == 1) {
            //             functionRow.push(item);
            //         }
            //     }
            // })
            // if (!functionRow.length) {
            //     //没有功能开放
            //     this.scheduleOnce(() => {
            //         if (GM.UIMgr.FindByClass(UIFightResult)) {
            //             this.lvUpPageQueue = this.lvUpOpen.bind(this, beforeLv, afterLv);
            //         } else {
            //             this.lvUpOpen(beforeLv, afterLv);
            //         }
            //     }, 0.01);
            //     return;
            // }
            // this.scheduleOnce(() => {
            //     if (GM.UIMgr.FindByClass(UIFightResult)) {
            //         this.lvUpPageQueue = this.HaveFunction.bind(this, beforeLv, afterLv, functionRow);
            //     } else {
            //         this.HaveFunction(beforeLv, afterLv, functionRow);
            //     }
            // }, 0.01);
        }, this)
        GM.UIMgr.Open(UIEnum.UILvUpEffect);
    }


    lvUpOpen(beforeLv: number, afterLv: number) {
        this.lvUpPageQueue = null;
        GM.UIMgr.Open(UIEnum.UIPlayerLevelUP, {
            beforeLv: beforeLv, afterLv: afterLv, onclose: () => {
                let cfg = Object.values(excel.Core_Core).filter(cfg => cfg.quality == 3 && cfg.NeedLevel > beforeLv && cfg.NeedLevel <= afterLv);
                let beansId: number[] = [];
                if (cfg.length > 0) {
                    cfg.forEach(cfg => {
                        beansId.push(cfg.ID);
                    })
                    GM.UIMgr.Open(UIEnum.PlayerNewBeans, {
                        beansIdArr: beansId, onclose: () => {
                            this.showFuction(beforeLv, afterLv);
                        }
                    } as any);
                    UIMain.guidePage.set(UIEnum.PlayerNewBeans.name, true);
                } else {
                    this.showFuction(beforeLv, afterLv);
                }
            }
        } as UIPlayerLevelUpUIArg);
        UIMain.guidePage.set(UIEnum.UIPlayerLevelUP.name, true);
    }

    showFuction(beforeLv: number, afterLv: number) {
        let functionRow: excel.IFuction_functionRow[] = [];
        Object.values(excel.Fuction_function).forEach((item) => {
            if (item.condition[0] == 1) {
                if (item.condition_num[0] > beforeLv && item.condition_num[0] <= afterLv && item.is_regular == 1) {
                    functionRow.push(item);
                }
            }
        })
        if (!functionRow.length) return;
        this.scheduleOnce(() => {
            if (GM.UIMgr.FindByClass(UIFightResult)) {
                this.lvUpPageQueue = this.HaveFunction.bind(this, beforeLv, afterLv, functionRow);
            } else {
                this.HaveFunction(beforeLv, afterLv, functionRow);
            }
        }, 0.01);
    }

    HaveFunction(beforeLv: number, afterLv: number, functionRow: excel.IFuction_functionRow[]) {
        this.lvUpPageQueue = null;
        GM.UIMgr.Open(UIEnum.UIPlayerFuctionUnlock, {
            functionRow: functionRow, onClose: () => {
                // GM.UIMgr.Open(UIEnum.UIPlayerLevelUP, {
                //     beforeLv: beforeLv, afterLv: afterLv, onclose: () => {
                //         let cfg = Object.values(excel.Core_Core).filter(cfg => cfg.quality == 3 && cfg.NeedLevel > beforeLv && cfg.NeedLevel <= afterLv);
                //         let beansId: number[] = [];
                //         if (cfg.length > 0) {
                //             cfg.forEach(cfg => {
                //                 beansId.push(cfg.ID);
                //             })
                //             GM.UIMgr.Open(UIEnum.PlayerNewBeans, {
                //                 beansIdArr: beansId, onclose: () => {
                //                     let functionRow: excel.IFuction_functionRow[] = [];
                //                     Object.values(excel.Fuction_function).forEach((item) => {
                //                         if (item.condition[0] == 1) {
                //                             if (item.condition_num[0] > beforeLv && item.condition_num[0] <= afterLv && item.is_regular == 1) {
                //                                 functionRow.push(item);
                //                             }
                //                         }
                //                     })
                //                     this.scheduleOnce(() => {
                //                         if (GM.UIMgr.FindByClass(UIFightResult)) {
                //                             this.lvUpPageQueue = this.HaveFunction.bind(this, beforeLv, afterLv, functionRow);
                //                         } else {
                //                             this.HaveFunction(beforeLv, afterLv, functionRow);
                //                         }
                //                     }, 0.01);
                //                 }
                //             } as any);
                //             UIMain.guidePage.set(UIEnum.PlayerNewBeans.name, true);
                //         }
                //     }
                // } as UIPlayerLevelUpUIArg);
            }
        } as UIPlayerFuctionUnlockUIarg)
        UIMain.guidePage.set(UIEnum.UIPlayerLevelUP.name, true);
    }

    //随机事件倒计时
    InitRandomCountDown(): void {

        if (GM.player.playerInfo.randomEvent.length < 1) {
            //没有随机事件
            return;
        }
        let curTime: number = GM.Network.GetServerTime();
        let timeOut: number = GM.player.playerInfo.randomEvent[0].endTime as number;
        let residueTime: number = timeOut - curTime;
        if (residueTime <= 0) {
            //时间到了
            GM.Network.SendMsg(11700, {
                function: 3,
                id: 1,
                num: 1
            }, (proto, data: any) => {

            }, this)
        }

    }
    initEvent() {
        GM.EventMgr.Listen([10600], (proto, data: any) => { //监听跑马灯              
            const horseRaceLamp = GM.UIMgr.FindByClass(UIHorseRaceLamp);
            const originText = excel.Notice_Notice[data.msgId].context;
            let content = CocosUtils.getInstance().formatString(/%s/g, originText, ...data.args);
            if (data.msgId == 1) {
                let arr = []
                for (let index = 0; index < data.qualityArgs.length; index++) {
                    arr.push(excel.Quality_quality[data.qualityArgs[index]].QualityColor);
                }
                content = CocosUtils.getInstance().formatString(/%d/g, content, ...arr);
            }
            if (UIHome.isHorseRaceLamp && horseRaceLamp) {
                // 添加空值校验
                if (horseRaceLamp.isValid && horseRaceLamp.getComponent(UIHorseRaceLamp)) {
                    horseRaceLamp.getComponent(UIHorseRaceLamp).updateTextList(content);
                }
            } else if (UIHome.isHorseRaceLamp && !horseRaceLamp) {
                this.scheduleOnce(() => {
                    // 增加异步回调确认
                    if (horseRaceLamp?.isValid && horseRaceLamp.getComponent(UIHorseRaceLamp)) {
                        horseRaceLamp.getComponent(UIHorseRaceLamp).updateTextList(content);
                    }
                }, 1);
            } else {
                // 添加加载完成回调
                GM.UIMgr.Open(UIEnum.UIHorseRaceLamp, content as any);
            }

        }, this)
        this.InitInviteListen();
        GM.EventMgr.Listen([UIHome.HOME_UPDATE_CURVIEW], (proto, data: any) => {
            this.updateCurNewView(data);
        }, this);

        GM.EventMgr.Listen([103], (proto, data: any) => {
            GM.Network.SendMsg(102, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
            }, this);
        }, this);

        GM.EventMgr.Listen(['player.functionMap.*.isLock', 'player.functionMap.*'], () => {
            this.initTab();
        }, this);
    }

    start() {
        this.initTab();
        this.changeView(this._defaultTabIndex);
    }

    initTab() {
        //是否显示军团
        let showClub = Utils.FunctionOpen(14);
        this.tabNode.children.forEach((item, index) => {
            if (index == 5) {
                item.getChildByName("jiesuo").active = showClub;
                // item.getComponent(Button).interactable = showClub;
                item.getChildByName("weijiesuo").active = !showClub;
            }
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                this.changeView(index);
            }, this);
        });
        //外界可以自动跳转页面
        GM.EventMgr.Listen(["Home_ChangeView"], (proto, data: any) => {
            this.changeView(data);
        }, this);
    }

    public changeView(selectIndex: number, isNew?: boolean) {
        if (this._lastTabIndex == selectIndex && !isNew) {
            this._lastTabIndex = selectIndex;
            return;
        }

        if (selectIndex == 0) {
            this.PlayerNode.active = false;
        } else {
            this.PlayerNode.active = true;
            this.PlayerNode.getComponent(PlayerInfo).showUI();
        }

        if (!this._views[selectIndex] && this._viewsName[selectIndex]) {
            if (selectIndex == 5) {
                const data = GM.player.playerInfo
                const cfg = excel.Fuction_function[14]
                if (data.level < cfg.condition_num[0]) {
                    const mesCfg = excel.Message_mes[100010]
                    Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
                    return
                }
                GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
                let guild = GM.player?.guildSystem?.guildBaseInfo?.guildId || 0;
                this._viewsName[5] = guild ? UIEnum.UIGuildMain : UIEnum.UIGuildList;
                if (guild) {
                    GM.UIMgr.Open(this._viewsName[selectIndex], {
                        openCB: (ui: UIComponent) => {
                            this._views[selectIndex] = ui.node;
                        }
                    }, null, (error: string, ui: UIComponent) => {
                        this._views[selectIndex] = ui.node;
                    });
                } else {
                    GM.Network.SendMsg(11218, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
                        if (data.code === 0 || data.code === 1025) {
                            //GM.UIMgr.Open(this._viewsName[selectIndex], data)
                            GM.UIMgr.Open(this._viewsName[selectIndex], {
                                openCB: (ui: UIComponent) => {
                                    this._views[selectIndex] = ui.node;
                                },
                                data: data
                            } as any, null, (error: string, ui: UIComponent) => {
                                this._views[selectIndex] = ui.node;
                            });
                        }
                    }, this);
                }
            } else {
                GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
                GM.UIMgr.Open(this._viewsName[selectIndex], {
                    openCB: (ui: UIComponent) => {
                        this._views[selectIndex] = ui.node;
                    }
                }, null, (error: string, ui: UIComponent) => {
                    this._views[selectIndex] = ui.node;
                });
            }
        }

        this._views.forEach((item: Node, index: number) => item && (item.active = index == selectIndex));
        this.setTabVisibleState(selectIndex, this._lastTabIndex);
        this._lastTabIndex = selectIndex;

    }

    updateCurNewView(viewArg: { name: string, prefab: string }) {
        if (this._views[this._lastTabIndex]) {
            GM.UIMgr.Close(this._views[this._lastTabIndex]);
            this._views[this._lastTabIndex] = null;
            this._viewsName[this._lastTabIndex] = viewArg;
            this.changeView(this._lastTabIndex, true);
        }
    }

    setTabVisibleState(selectIndex: number, lastIndex: number) {
        this.tabNode.children[selectIndex].getChildByPath('check').active = true;
        if (lastIndex != undefined && lastIndex != null) {
            this.tabNode.children[lastIndex].getChildByPath('check').active = false;
        }
    }

    /**商城、角色、战斗、核心、基地、军团(到条件才出) */
    private _viewsName = [UIEnum.UIGoldStoreshop, UIEnum.UIEquipmentMain, UIEnum.UIMain, UIEnum.UICore, UIEnum.UIBase, UIEnum.UIGuildMain];
    private _views = [null, null, null, null, null, null];
    private _lastTabIndex: number;
    private readonly _defaultTabIndex: number = 2;

    public static HOME_UPDATE_CURVIEW: string = 'HOME_UPDATE_CURVIEW';

    public exitGuild() {
        this._views[5] = null;
    }

    public joinGuild() {
        this._views[5] = null;
        this._viewsName[5] = UIEnum.UIGuildMain;
        GM.UIMgr.Open(this._viewsName[5], {
            openCB: (ui: UIComponent) => {
                this._views[5] = ui.node;
            }
        }, null, (error: string, ui: UIComponent) => {
            this._views[5] = ui.node;
        });
    }

    public outGuild() {
        this._views[5] = null;
        this._viewsName[5] = UIEnum.UIGuildList;
        GM.Network.SendMsg(11218, { uid: GM.player.playerInfo.uid }, (proto: number, data: any) => {
            if (data.code === 0 || data.code === 1025) {
                GM.UIMgr.Open(this._viewsName[5], {
                    openCB: (ui: UIComponent) => {
                        this._views[5] = ui.node;
                    },
                    data: data
                } as any, null, (error: string, ui: UIComponent) => {
                    this._views[5] = ui.node;
                });
            }
        }, this);
    }
}



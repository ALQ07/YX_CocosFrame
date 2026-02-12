import { _decorator, Button, Component, ImageAsset, instantiate, Label, math, Node, Prefab, resources, RichText, sp, Sprite, TextAsset, Texture2D } from 'cc';
import { ShowTabView } from '../Common/ShowTab/UIShowTab';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { config } from 'process';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { ResearchLaboratory2 } from '../RedPointList/ResearchLaboratory2';
import { join } from 'node:path/posix';
const { ccclass, property } = _decorator;

@ccclass('UIResearchLaboratory')
export class UIResearchLaboratory extends Component implements ShowTabView {
    private Common: Node;
    private Boss: Node;
    private BtnGroup: Node;
    private GetBtn: Node;
    private TestBtn: Node;
    private monsterNode: { [key: string]: Node[] } = {};
    private monsterCount: { [key: string]: number } = {};
    private btnCount: number[][] = []
    private btnNodeRed: number[] = []
    private Type: number = 1;
    private NowIndex: number = 0;
    private NowEnemyAry: Array<excel.IMonster_MonsterRow> = [];

    protected onLoad(): void {
        this.Common = this.node.getChildByPath('common');
        this.Boss = this.node.getChildByPath('boss');
        this.BtnGroup = this.node.getChildByPath('btnGroup');
        this.GetBtn = this.node.getChildByPath('getBtn');
        this.TestBtn = this.node.getChildByPath('testBtn');
        GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
        this.GetBtn.on(Button.EventType.CLICK, this.getBtnClick, this);
        this.TestBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11705, { function: 4 }, (proto: number, data: any) => {
                if (data.code == 0) {
                    this.updateUI();
                }
            }, this);
        }, this);

        GM.EventMgr.Listen(['player.pictureBook.*', 'player.pictureBook'], () => {
            this.updateUI();
        }, this)
    }

    protected start(): void {
        let content = this.node.parent.parent.getChildByPath('tabScv/view/content');
        content.children.forEach((item, index) => {
            item.getChildByPath('red').active = true;
            item.getChildByPath('red').addComponent(ResearchLaboratory2).setId(index + 1);
        })
    }

    getBtnClick() {
        if (this.GetBtn.getChildByPath('no').active) {
            Utils.ShowTip(Utils.getText(100008));
            return;
        }

        // const rewards: { [key: number]: number } = {};
        // Object.keys(GM.player.pictureBook).forEach(key => {
        //     let info = GM.player.pictureBook[key];
        //     if (info == 1) {
        //         let config = excel.Monster_Monster[key];
        //         if (!rewards[config.CollectReward[0][0]]) {
        //             rewards[config.CollectReward[0][0]] = config.CollectReward[0][1];
        //         } else {
        //             rewards[config.CollectReward[0][0]] += config.CollectReward[0][1];
        //         }
        //     }
        // })

        GM.Network.SendMsg(11700, { function: 6, id: 0 }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                this.updateUI();
            }
        }, this);
    }

    changeView(tabName: string) {
        if (!tabName) return;

        switch (tabName) {
            case '小怪':
                this.Type = 1;
                break;
            case '精英':
                this.Type = 2;
                break;
            case '首领':
                this.Type = 3;
                break;
            default:
                break;
        }
        this.NowIndex = 0;

        this.updateUI();
    }
    public SetBtnRed(max: number): void {
        for (let i = 0; i < this.BtnGroup.children.length; ++i) {
            if (this.BtnGroup.children[i].active == false) {
                //不需要计算红点
                return
            }
            let red: Node = this.BtnGroup.children[i].getChildByName("red");
            red.active = false;
            for (let j = i * max; j < i * max + max; ++j) {
                let config = this.NowEnemyAry[j]
                if (!config) {
                    continue;
                }
                let info = GM.player.pictureBook[config.id];
                if (info == 1) {
                    red.active = true;
                    break;
                }
            }

        }
    }
    updateUI() {
        this.NowEnemyAry = Object.values(excel.Monster_Monster).filter(item => item.MonsterType == this.Type);

        this.Common.active = this.Type != 3;
        this.Boss.active = this.Type == 3;
        let content = this.Type == 3 ? this.Boss : this.Common;
        let max = this.Type == 3 ? 9 : 16;
        //let max = 16;
        let pageNum = Math.ceil(this.NowEnemyAry.length / max);

        this.BtnGroup.children.forEach(item => { item.active = false; });
        for (let i = 0; i < pageNum; i++) {
            let btn = this.BtnGroup.children[i];
            if (!btn) {
                btn = instantiate(this.BtnGroup.children[0]);
                btn.parent = this.BtnGroup;
            }
            btn.active = true;

            let number = btn.getChildByPath('num').getComponent(Label);
            number.string = `${i + 1}`;
            btn.getChildByPath('check/num').getComponent(Label).string = `${i + 1}`;
            btn.off(Button.EventType.CLICK);
            btn.on(Button.EventType.CLICK, () => {
                this.NowIndex = i;
                this.updateBtn();
                this.updateContent(content, max);
            }, this);
            if (i == pageNum - 1) {
                //最后一个
                btn.getChildByPath('jiangedian').active = false;
            } else {
                btn.getChildByPath('jiangedian').active = true;
            }
        }
        this.updateBtn();
        this.updateContent(content, max);
        this.updateGet();
        this.SetBtnRed(max);
    }

    updateBtn() {
        this.BtnGroup.children.forEach((item, index) => {
            item.getChildByPath('check').active = index == this.NowIndex;
        })
    }

    updateContent(content: Node, max) {
        content.children.forEach((item, index) => {
            let config = this.NowEnemyAry[index + this.NowIndex * max];
            if (!config) {
                item.active = false;
            } else {
                item.active = true;
                let info = GM.player.pictureBook[config.id];
                let have = item.getChildByPath('have');
                //let no = item.getChildByPath('no');
                let check = item.getChildByPath('new');
                let icon = item.getChildByPath('icon');
                let title = item.getChildByPath('tile');
                let wen = item.getChildByPath('wen');

                //显示角标
                title.active = config.MonsterType != 1;
                if (info == undefined) {
                    have.active = false;
                    // no.active = true;
                    check.active = false;
                    wen.active = true;
                    this.SetSkeleton(icon, config.Model, config.illustratedScale, false);
                } else {
                    have.active = true;
                    //  no.active = false;
                    wen.active = false;

                    check.active = info == 1;
                    if (config.MonsterType == 3) {
                        //boss
                        let name = have.getChildByPath('name/name').getComponent(RichText);
                        name.string = config.MonsterName;

                    } else {
                        let name = have.getChildByPath('name/name').getComponent(Label);
                        name.string = config.MonsterName;
                    }
                    //   let name = have.getChildByPath('name/name').getComponent(RichText);
                    this.SetSkeleton(icon, config.Model, config.illustratedScale, true);
                    // Utils.setSpriteFrame(icon, config.Model);
                    //   name.string = config.MonsterName;
                }

                item.off(Button.EventType.CLICK);
                item.on(Button.EventType.CLICK, () => {
                    //  if (info != 1) {
                    //打开详情页面
                    GM.UIMgr.Open(UIEnum.UIEnemyInfo, { config: config, Research: this, max: max } as any);
                    //  } else {
                    //     const rewards: { [key: number]: number } = {};
                    //     rewards[config.CollectReward[0][0]] = config.CollectReward[0][1];
                    //     GM.Network.SendMsg(11700, { function: 6, id: config.id }, (proto: number, data: any) => {
                    //         if (data.code == 0) {
                    //             GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                    //             this.updateUI();
                    //   this.SetBtnRed(16);
                    //         }
                    //     }, this);
                    // }

                }, this);
            }
        })
    }

    updateGet() {
        let haveNew = false;
        Object.entries(GM.player.pictureBook).forEach(([key, item]) => {
            if (item == 1 && excel.Monster_Monster[key].CollectReward.length != 0) {
                haveNew = true;
            }
        })

        this.GetBtn.getChildByPath('no').active = !haveNew;
        //   this.GetBtn.getComponent<Button>(Button).interactable = haveNew;
    }
    SetSkeleton(icon: Node, path: string, scale: number, show: boolean = true) {
        if (icon.children.length > 0) {
            //有节点
            for (let i = 0; i < icon.children.length; i++) {
                let monstNode: Node = icon.children[i];
                let monstStr: string = monstNode.name;
                this.monsterNode[monstStr].push(monstNode);
                ++this.monsterCount[monstStr];
                icon.removeChild(icon.children[i]);
            }
        }
        if (!this.monsterCount[path] || this.monsterCount[path] == 0) {
            GM.ResMgr.Res.load("Monster/" + path, Prefab, (err: Error, prefab) => {
                let monster = instantiate(prefab);
                monster.setScale(scale / 100, scale / 100)
                //   monster.setScale(1, 1);
                monster.setPosition(0, 0, 0);
                this.monsterCount[path] ? this.monsterCount[path]++ : this.monsterCount[path] = 1;
                this.monsterNode[path] ? this.monsterNode[path].push(monster) : this.monsterNode[path] = [monster];
                let monsters: Node[] = this.monsterNode[path];
                icon.addChild(monsters[monsters.length - 1]);
                --this.monsterCount[path];
                monsters.pop();
                if (show) {
                    icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#FFFFFF');
                } else {
                    icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#000000');
                }
                icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).animation = "idle";
            }
            )
        } else {
            let monsters: Node[] = this.monsterNode[path];
            icon.addChild(monsters[monsters.length - 1]);
            --this.monsterCount[path];
            monsters.pop();
            if (show) {
                icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#FFFFFF');
            } else {
                icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#000000');
            }
            icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).animation = "idle";
        }

    }
}
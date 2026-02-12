import { _decorator, Button, Component, instantiate, Label, math, Node, Prefab, sp, Sprite, } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { config } from 'node:process';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import { UIResearchLaboratory } from './UIResearchLaboratory';
import { UISkillDescTipUIArg } from '../Equipment/UISkillDescTip';
const { ccclass, property } = _decorator;

@ccclass('UIEnemyInfo')
export class UIEnemyInfo extends Component {
    private CloseBtn: Node;
    private Icon: Node;
    private Name: Label;
    private Title1: Node;
    private Title2: Node;
    private Desc: Label;
    private introduct: Node;
    private _max: number;

    private Config: excel.IMonster_MonsterRow;
    private research: UIResearchLaboratory;

    protected onLoad(): void {
        // this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Icon = this.node.getChildByPath('bg/Sprite-001/icon');
        this.Name = this.node.getChildByPath('bg/name/name').getComponent(Label);
        this.Desc = this.node.getChildByPath('bg/bg/desc').getComponent(Label);
        this.Title1 = this.node.getChildByPath('bg/name/title1');
        this.Title2 = this.node.getChildByPath('bg/name/title2');
        this.introduct = this.node.getChildByPath('introduct');
        this.Config = this.node.getComponent(UIComponent).arg.config;
        this.research = this.node.getComponent(UIComponent).arg.Research;
        this._max = this.node.getComponent(UIComponent).arg.max;

        // this.CloseBtn.on(Button.EventType.CLICK, () => GM.UIMgr.Close(this.node), this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.SetSkeleton(this.Icon, this.Config.Model, this.Config.illustratedScale);
    }
    SetSkeleton(icon: Node, path: string, scale: number) {

        GM.ResMgr.Res.load("Monster/" + path, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            monster.setScale(scale / 100, scale / 100, monster.scale.z)
            monster.setPosition(0, 0, 0);
            icon.addChild(monster);
            let info: number = GM.player.pictureBook[this.Config.id];
            if (info) {
                this.introduct.active = true;
                this.Icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#FFFFFF');
                this.Name.string = this.Config.MonsterName;
                this.Desc.string = this.Config.MonsterDescribe;
                // this.Title1.active = this.Config.MonsterType == 2;
                // this.Title2.active = this.Config.MonsterType == 3;
                this.introduct.active = true;
                let skillLayout: Node = this.introduct.getChildByPath("skillBg/Layout")
                let skillIcon: Node = instantiate(skillLayout.children[0]);
                skillLayout.removeAllChildren();
                for (let i = 0; i < this.Config.SuggestSkill.length; i++) {
                    let curSkillNode = instantiate(skillIcon);
                    skillLayout.addChild(curSkillNode);
                    let coreSKill: excel.ICore_CoreRow = excel.Core_Core[this.Config.SuggestSkill[i]];
                    Utils.setSpriteFrame(curSkillNode.getChildByName("icon").getComponent(Sprite), coreSKill.Res, SpriteType.coreIcon);
                    curSkillNode.on(Button.EventType.CLICK, () => {
                        //GM.UIMgr.Open(UIEnum.UICoreDetail, { skillName: coreSKill.Name, skillIcon: coreSKill.Res, skillDetail: coreSKill.Detail } as any);
                        GM.UIMgr.Open(UIEnum.UISkillDescTip, { skillId: coreSKill.ID } as UISkillDescTipUIArg)

                    })
                }
                let good: Node = this.introduct.getChildByName("Goods");
                let getBtn: Node = this.introduct.getChildByName("getBtn");
                if (info == 1) {
                    //奖励未领取
                    let afterGood: Node = instantiate(good);
                    good.getComponent(Goods).init(this.Config.CollectReward[0][0], { num: this.Config.CollectReward[0][1], showEffect: true })
                    getBtn.on(Button.EventType.CLICK, () => {
                        const rewards: { [key: number]: number } = {};
                        rewards[this.Config.CollectReward[0][0]] = this.Config.CollectReward[0][1];
                        GM.Network.SendMsg(11700, { function: 6, id: this.Config.id }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data)
                                this.research.updateUI();
                                this.research.SetBtnRed(this._max);
                                afterGood.getComponent(Goods).init(this.Config.CollectReward[0][0], { num: this.Config.CollectReward[0][1], showGeted: true });
                                afterGood.setPosition(good.position);
                                afterGood.setParent(this.introduct);
                                good.removeFromParent();
                                getBtn.getComponent(Sprite).grayscale = true;
                                getBtn.getComponent(Button).interactable = false;
                                getBtn.getChildByName("Label").getComponent(Label).string = "已领取";
                            }
                        }, this);
                    })
                } else {
                    //已经领取
                    // good.getComponent(Goods).init(this.Config.CollectReward[0][0], { num: this.Config.CollectReward[0][1], showGeted: true })
                    good.active = false;
                    getBtn.active = false; //getComponent(Sprite).grayscale = true;
                    //   getBtn.getComponent(Button).interactable = false;
                    //  getBtn.getChildByName("Label").getComponent(Label).string = "已领取";
                }

            } else {
                this.Icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#000000');
                this.Desc.string = `解锁后可获得${this.Config.CollectReward[0][1]}道金`;
                //    this.Title1.active = false;
                //  this.Title2.active = false;
                this.introduct.active = false;
            }
        }
        )
    }

}



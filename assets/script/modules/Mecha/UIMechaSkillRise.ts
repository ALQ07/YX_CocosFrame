import { _decorator, Button, Component, Label, math, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { Goods } from '../Common/Item/Goods';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIMechaSkillRise')
export class UIMechaSkillRise extends Component {
    private CloseBtn: Node;
    private Name: Label;
    private Lv: Node;
    private Attr: Node;
    private CostNode: Node;
    private Cost: Node;
    private UpLvBtn: Node;
    private MaxBtn: Node;

    private MechaId: number;
    private SkillId: number;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.Name = this.node.getChildByPath('bg/riseLevel/name').getComponent(Label);
        this.Lv = this.node.getChildByPath('bg/riseLevel/level');
        this.Attr = this.node.getChildByPath('bg/riseLevel/attr/attr1');
        this.CostNode = this.node.getChildByPath('bg/riseLevel/cost');
        this.Cost = this.node.getChildByPath('bg/riseLevel/cost/goods');
        this.UpLvBtn = this.node.getChildByPath('bg/riseLevel/btn_rise');
        this.MaxBtn = this.node.getChildByPath('bg/riseLevel/btn_risefull');

        this.MechaId = this.node.getComponent(UIComponent).arg.MechaId;
        this.SkillId = this.node.getComponent(UIComponent).arg.SkillId;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.UpLvBtn.on(Button.EventType.CLICK, this.upLvBtnClick, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    upLvBtnClick() {
        GM.Network.SendMsg(12904, { mechaId: this.MechaId, killId: this.SkillId }, (proto: number, data: any) => {
            if (data.code === 0) {
                Utils.ShowTip('升级成功');
                this.updateUI();
            }
        }, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        let mechaConfig = excel.Mecha_Mecha[this.MechaId];
        let info = GM.player.mechaSystem.mechaInfo.Get(this.MechaId);
        let skillConfig = excel.Mecha_MechaSkill[this.SkillId];
        this.Name.string = skillConfig.SkillName;
        let skillLv = info.kill[skillConfig.ID];
        this.Lv.getChildByPath('level1').getComponent(Label).string = skillLv + '级';
        this.Lv.getChildByPath('level2').getComponent(Label).string = (skillLv + 1) + '级';
        this.Attr.getChildByPath('attrB').getComponent(Label).string = skillConfig.SkillDesc.replace('%d', `${skillConfig.SkillValue1[skillLv] / 100}%`);
        if (skillLv >= skillConfig.SkillLevelLimit) {
            this.Lv.children[1].active = false;
            this.Lv.children[2].active = false;
            this.Attr.children[1].active = false;
            this.Attr.children[2].active = false;
            this.MaxBtn.active = true;
            this.UpLvBtn.active = false;
            this.CostNode.active = false;
        } else {
            this.Attr.getChildByPath('attrF').getComponent(Label).string = skillConfig.SkillDesc.replace('%d', `${skillConfig.SkillValue1[skillLv + 1] / 100}%`);
            let good = this.Cost.getChildByPath('Goods');
            let num = this.Cost.getChildByPath('num');

            good.getComponent(Goods).init(skillConfig.LevelCost[skillLv][0], { num: false });
            let haveNum = GM.player.bagMap.Get(skillConfig.LevelCost[skillLv][0])?.itemNum as number || 0;
            num.children[0].getComponent(Label).string = haveNum + '';
            num.children[2].getComponent(Label).string = skillConfig.LevelCost[skillLv][1] + '';

            num.children[0].getComponent(Label).color = haveNum >= skillConfig.LevelCost[skillLv][1] ? math.color('#FFFFFF') : math.color('#FF0000');
        }
    }
}
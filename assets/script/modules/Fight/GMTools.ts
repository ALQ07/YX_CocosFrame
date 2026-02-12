import { _decorator, Button, Color, Component, EditBox, EventTouch, Label, Node, Sprite, Toggle, tween, UITransform, v3, Widget } from 'cc';
import ScrollViewLoadUtils from 'db://assets/GM/Utils/ScrollViewLoadUtils';
import Utils from 'db://assets/GM/Utils/Utils';
import FightConfig from 'db://assets/plugin/Fighting/FightConfig';
import Fighting from 'db://assets/plugin/Fighting/Fighting';
import { FightPlayerMgr } from 'db://assets/plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { MonsterMgr } from 'db://assets/plugin/FightMgr/MonsterMgr/MonsterMgr';
import UnitMgr from 'db://assets/plugin/FightMgr/UnitMgr/UnitMgr';
import { UnitType } from 'db://assets/plugin/FightUtils';
import { GAbilityLib } from 'db://assets/plugin/GAS/GASGen/GAbilityLib';
import { GAttrLib } from 'db://assets/plugin/GAS/GASGen/GAttrLib';
import { GEffectLib } from 'db://assets/plugin/GAS/GASGen/GEffectLib';
import { MonsterList } from 'db://assets/plugin/GAS/GASGen/GMonsterLib';
import { SkillList } from 'db://assets/plugin/GAS/GASGen/GSkillLib';
import { GTagLib } from 'db://assets/plugin/GAS/GASGen/GTagLib';
import AbstractAbility from 'db://assets/plugin/GAS/Runtime/Ability/AbstractAbility';
import { EffectsDurationPolicy } from 'db://assets/plugin/GAS/Runtime/Effects/GameplayEffect';
import { GameplayEffectAsset } from 'db://assets/plugin/GAS/Runtime/Effects/GameplayEffectAsset';
import GameplayTag from 'db://assets/plugin/GAS/Runtime/Tags/GameplayTag';
const { ccclass, property } = _decorator;

const TABCLICKCOLOR = new Color().fromHEX('#FF0000');
const TABNORMALCOLOR = new Color().fromHEX('#000000');

@ccclass('GMTools')
export class GMTools extends Component {
    @property(Node) CreateView: Node = null;
    @property(Node) CreateBtn: Node = null;
    @property(Node) GenMonsterBtn: Node = null;
    @property(Node) ClearMonsterBtn: Node = null;

    @property(Node) GMBtn: Node = null;
    @property(Node) GMView: Node = null;
    @property(Node) GMTab: Node = null;
    @property(Node) GMContent: Node = null;

    @property(EditBox) Eidtor_id: EditBox = null;
    @property(EditBox) Editor_x: EditBox = null;
    @property(EditBox) Editor_y: EditBox = null;
    @property(EditBox) Editor_hp: EditBox = null;
    @property(EditBox) Editor_atk: EditBox = null;
    @property(Toggle) Toggle_move: Toggle = null;

    @property(Toggle) Toggle_bullet: Toggle = null;
    @property(Node) GE_svContent: Node = null;
    @property(Node) GE_sv0: Node = null;
    @property(Node) GE_leftContent: Node = null;
    @property(Node) GE_sv1: Node = null;
    @property(Node) GE_rightContent: Node = null;
    @property(Node) GE_leftBtns: Node = null;
    @property(Node) GE_sv2: Node = null;
    @property(Node) GE_seletedContent: Node = null;

    @property(EditBox) GA_Editor_main: EditBox = null;
    @property(EditBox) GA_Editor_ID: EditBox = null;
    @property(Node) GA_content: Node = null;
    @property(Toggle) GA_Toggle_CD: Toggle = null;
    @property(Toggle) GA_Toggle_Cost: Toggle = null;

    @property(EditBox) Tag_Editor_main: EditBox = null;
    @property(EditBox) Tag_Editor_ID: EditBox = null;
    @property(Node) Tag_Content: Node = null;

    @property(EditBox) Attr_Editor_main: EditBox = null;
    @property(EditBox) Attr_Editor_ID: EditBox = null;
    @property(EditBox) Attr_Editor_curValue: EditBox = null;
    @property(EditBox) Attr_Editor_newValue: EditBox = null;
    @property(Node) Attr_modify: Node = null;

    private CreaterState: boolean = false;
    private GMState: boolean = false;
    private GMIndex: number = 0;
    private GEButtonIndex: number = 0;
    private ModifyAttrType: number = 0;
    private skillID: number = 0;
    private selectedEffects: GameplayEffectAsset[] = [];

    InitData() {
        this.CreateBtn.on(Node.EventType.TOUCH_END, this.onCreateBtnClick, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this)
        this.GenMonsterBtn.on(Node.EventType.TOUCH_END, this.onGenMonsterBtnClick, this);
        this.ClearMonsterBtn.on(Node.EventType.TOUCH_END, this.onClearMonsterBtnClick, this);
        this.GMBtn.on(Node.EventType.TOUCH_END, this.onGMBtnClick, this);
        this.Toggle_bullet.node.on(Toggle.EventType.TOGGLE, this.onToggle_bulletClick, this);
        this.Attr_Editor_ID.node.on(EditBox.EventType.EDITING_DID_ENDED, this.onAttrEditorIDEnd, this);
        this.Attr_Editor_main.node.on(EditBox.EventType.EDITING_DID_ENDED, this.onAttrEditorIDEnd, this);
        this.Eidtor_id.node.on(EditBox.EventType.EDITING_DID_ENDED, this.onCreateEditorIDEnd, this);
        this.Attr_modify.on(Node.EventType.TOUCH_END, this.onAttrModifyClick, this);
        this.GMTab.children[0].getComponent(Sprite).color = TABCLICKCOLOR;
        this.GMTab.children.forEach((tab, index) => {
            this.GMIndex = index;
            tab.on(Node.EventType.TOUCH_END, () => {
                this.GMContent.children.forEach((content, i) => content.active = index == i);
                this.GMTab.children.forEach((ITab, IIndex) => ITab.getComponent(Sprite).color = index == IIndex ? TABCLICKCOLOR : TABNORMALCOLOR);
            }, this)
        })
        this.GA_content.children.forEach((item, index) => {
            if (index > 3) {
                item.getChildByName('Button').on(Node.EventType.TOUCH_END, () => this.GAOperation(index - 4), this);
            }
        })
        this.Tag_Content.children.forEach((item, index) => {
            if (index > 1) {
                item.getChildByName('Button').on(Node.EventType.TOUCH_END, () => this.TagOperation(index - 2), this);
            }
        })
        this.GE_leftBtns.children.forEach((item, index) => {
            item.on(Node.EventType.TOUCH_END, () => {
                this.GEButtonIndex = index;
                this.GEOperation(index);
            }, this)
        })
    }

    InitGEData() {
        this.GMContent.children.forEach((item, index) => item.active = index == 0)
        this.GE_svContent.children.forEach(item => item.active = false)
        this[`GE_sv0`].active = true;
        this.setGEData();
        this.onToggle_bulletClick();
    }

    InitCreateData() {
        const monsterID = parseInt(this.Eidtor_id.string);
        this.Editor_hp.string = MonsterList[monsterID].hp.toString();
        this.Editor_atk.string = MonsterList[monsterID].attack.toString();
    }

    setGEData() {
        let skills = Object.values(SkillList);
        this.GE_leftContent.getComponent(ScrollViewLoadUtils).Load(skills.length, (item, index) => {
            item.getChildByName('Label').getComponent(Label).string = skills[index].name;
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                this.GE_sv1.active = true;
                this.skillID = skills[index].id;
                this.setGEItem();
            }, this);
        })
    }

    setGEItem() {
        let effects = Object.values(GEffectLib.GameplayEffectMap);
        let effectKeys = Object.keys(GEffectLib.GameplayEffectMap).map(key => parseInt(key)).filter(key => GEffectLib.GameplayEffectMap[key].Description.startsWith(`${this.skillID}|`));
        effects = effects.filter(effect => effect.Description.startsWith(`${this.skillID}|`));
        this.GE_rightContent.getComponent(ScrollViewLoadUtils).Load(effectKeys.length, (item, index) => {
            item.getChildByName('Label').getComponent(Label).string = GEffectLib.GameplayEffectMap[effectKeys[index]].Description.replace(`${this.skillID}|`, '');
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                Fighting.Instance.chooseSkill([{ skillId: this.skillID, count: 1, geIds: [effectKeys[index]] }]);
                this.selectedEffects.push(GEffectLib.GameplayEffectMap[effectKeys[index]]);
                // this.onGMBtnClick();
            }, this);
        })
    }

    setGESelectedData() {
        this.GE_seletedContent.getComponent(ScrollViewLoadUtils).Load(this.selectedEffects.length, (item, index) => {
            item.getChildByName('Label').getComponent(Label).string = this.selectedEffects[index].Description.split('|')[1];
            item.off(Button.EventType.CLICK);
        })
    }

    setGEDeleteData() {
        const asc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);
        const effects = asc.GameplayEffectContainer.GameplayEffects().filter(item => item.DurationPolicy != EffectsDurationPolicy.Instant);
        this.GE_seletedContent.getComponent(ScrollViewLoadUtils).Load(effects.length, (item, index) => {
            item.getChildByName('Label').getComponent(Label).string = effects[index].GameplayEffect.Description.split('|')[1];
            item.off(Button.EventType.CLICK);
            item.on(Button.EventType.CLICK, () => {
                asc.GameplayEffectContainer.RemoveGameplayEffectSpec(effects[index]);
            }, this)
        })
    }

    onLoad() {
        if (!FightConfig.isGM) return;
        this.InitData();
        this.InitGEData();
        this.InitCreateData();
    }

    start() {

    }

    update(deltaTime: number) {
        this.GEButtonIndex == 2 && this.GMState && this.setGEDeleteData();
    }

    GEOperation(type: number) {
        this.GE_svContent.children.forEach(item => item.active = false);
        switch (type) {
            case 0: this.GE_sv0.active = true; this.GE_sv1.active = !!this.skillID; this.setGEData(); break;
            case 1: this.GE_sv2.active = true; this.setGESelectedData(); break;
            case 2: this.GE_sv2.active = true; this.setGEDeleteData(); break;
        }
    }

    GAOperation(type: number) {
        const unit = UnitMgr.Instance.getUnitByUUID(parseInt(this.GA_Editor_main.string.trim().split('-')[0]));
        if (!unit) return Utils.ShowTip(`请选择单位`);
        const GAID = parseInt(this.GA_Editor_ID.string.trim());
        if (!GAID) return Utils.ShowTip(`请输入GAID`);
        const info = GAbilityLib.AbilityMapById[GAID].Asset;
        const ability = new (info.AbilityType())(info) as AbstractAbility;
        const asc = unit.asc;
        switch (type) {
            case 0:
                const spec = asc.GrantAbility(ability);
                spec.IgnoreCD = this.GA_Toggle_CD.isChecked;
                spec.IgnoreCost = this.GA_Toggle_Cost.isChecked;
                break;
            case 1: asc.AbilityContainer.RemoveAbility(ability); break;
            case 2: asc.AbilityContainer.CancelAbility(ability.Name); break;
            case 3: asc.AbilityContainer.TryActivateAbility(ability.Name); break;
        }
    }

    TagOperation(type: number) {
        const unit = UnitMgr.Instance.getUnitByUUID(parseInt(this.GA_Editor_main.string.trim().split('-')[0]));
        if (!unit) return Utils.ShowTip(`请选择单位`);
        const TagID = parseInt(this.Tag_Editor_ID.string.trim());
        if (!TagID) return Utils.ShowTip(`请输入TagID`);
        const asc = unit.asc;
        const tags: GameplayTag[] = this.Tag_Editor_ID.string.trim().split(';').map(tag => GTagLib.TagMapById[tag]);
        switch (type) {
            case 0: asc.AddFixedTags(tags); break;
            case 1: asc.RemoveFixedTags(tags); break;
        }
    }

    onAttrModifyClick() {
        const unit = UnitMgr.Instance.getUnitByUUID(parseInt(this.GA_Editor_main.string.trim().split('-')[0]));
        if (!unit) return Utils.ShowTip(`请选择单位`);
        const asc = unit.asc;
        const attrID = parseInt(this.Attr_Editor_ID.string.trim());
        if (!asc.AttributeAggregators.get(attrID)) return Utils.ShowTip(`属性不存在`);
        if (!this.Attr_Editor_newValue.string.trim()) return Utils.ShowTip(`请输入修改值`);
        if (this.ModifyAttrType == 0) {
            asc.AttributeAggregators.get(attrID).base.SetBaseValue(parseInt(this.Attr_Editor_newValue.string.trim()));
        } else {
            asc.AttributeAggregators.get(attrID).base.SetMaxValue(parseInt(this.Attr_Editor_newValue.string.trim()));
        }
        this.Attr_Editor_newValue.string = ``;
        this.onAttrEditorIDEnd();
    }

    onAttrEditorIDEnd() {
        const unit = UnitMgr.Instance.getUnitByUUID(parseInt(this.GA_Editor_main.string.trim().split('-')[0]));
        if (!unit) return this.Attr_Editor_curValue.string = `单位null`;
        const asc = unit.asc;
        const attrID = parseInt(this.Attr_Editor_ID.string.trim());
        if (!asc.AttributeAggregators.get(attrID)) return this.Attr_Editor_curValue.string = `属性不存在`;
        const value = asc.GetAttributeCurrentValue(attrID);
        const valueName = GAttrLib.getAttributeById(attrID).desc;
        this.Attr_Editor_curValue.string = `${value}(${valueName})`;
    }

    onAttrToggleContainerClick(toggle: Toggle) {
        this.ModifyAttrType = toggle.node.getSiblingIndex();
    }

    onToggle_bulletClick() {
        FightConfig.isShoot = this.Toggle_bullet.isChecked;
        // this.onGMBtnClick();
    }

    setEditorFromUnit(unit: UnitType) {
        this.GA_Editor_main.string = `${unit.uuid}-${unit.name}`;
        this.Tag_Editor_main.string = `${unit.uuid}-${unit.name}`;
        this.Attr_Editor_main.string = `${unit.uuid}-${unit.name}`;
    }

    onTouchEnd(event: EventTouch) {
        const fightContainer = this.node.parent;
        const worldLocation = event.getUILocation();
        const localLocation = fightContainer.getComponent(UITransform).convertToNodeSpaceAR(v3(worldLocation.x, worldLocation.y, 0));
        this.Editor_x.string = localLocation.x.toString();
        this.Editor_y.string = localLocation.y.toString();
    }

    onCreateEditorIDEnd() {
        let id = parseInt(this.Eidtor_id.string.trim());
        this.Editor_hp.string = MonsterList[id]?.hp?.toString() || `0`;
        this.Editor_atk.string = MonsterList[id]?.attack?.toString() || `0`;
    }

    onGenMonsterBtnClick() {
        let id = parseInt(this.Eidtor_id.string.trim());
        let pos = { x: parseInt(this.Editor_x.string), y: parseInt(this.Editor_y.string) };
        const hp = parseInt(this.Editor_hp.string);
        const atk = parseInt(this.Editor_atk.string);
        const monster = MonsterMgr.Instance.createMonsterByGM(id, hp, atk, pos);
        monster.motion = this.Toggle_move.isChecked;
    }

    onClearMonsterBtnClick() {
        MonsterMgr.Instance.monsterList.forEach(monster => {
            monster.destory();
        })
    }

    onCreateBtnClick() {
        const width = this.CreateView.getComponent(UITransform).contentSize.width;
        if (!this.CreaterState) {
            this.CreaterState = true;
            tween(this.CreateView.getComponent(Widget)).by(0.2, { left: width }, {
                easing: 'cubicOut'
            }).start();
        } else {
            tween(this.CreateView.getComponent(Widget)).by(0.2, { left: -width }, {
                easing: 'backIn'
            }).start();
            this.CreaterState = false;
        }
    }

    onGMBtnClick() {
        const Player1Content = this.node.parent.getChildByName('Player1');
        const MonsterContent = this.node.parent.getChildByName('Monsters');
        const Player1Index = Player1Content.getSiblingIndex();
        const MonsterIndex = MonsterContent.getSiblingIndex();
        const height = this.GMView.getComponent(UITransform).contentSize.height;
        if (!this.GMState) {
            this.GMState = true;
            this.node.off(Node.EventType.TOUCH_END);
            this.node.setSiblingIndex(Player1Index + 1);
            tween(this.GMView.getComponent(Widget)).by(0.2, { bottom: height }, {
                easing: 'cubicOut'
            }).start();
        } else {
            this.node.setSiblingIndex(MonsterIndex);
            this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
            tween(this.GMView.getComponent(Widget)).by(0.2, { bottom: -height }, {
                easing: 'backIn'
            }).start();
            this.GMState = false;
        }
    }

}
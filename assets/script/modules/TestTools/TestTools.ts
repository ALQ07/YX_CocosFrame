import { _decorator, Button, Component, EditBox, Label, Node, Toggle } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import FightConfig from '../../../plugin/Fighting/FightConfig';
import { FightType } from '../../../plugin/FightUtils';
import { PlayerCultivateInfo } from '../Core/PlayerCultivateInfo';
const { ccclass, property } = _decorator;

@ccclass('TestTools')
export class TestTools extends Component {
    @property(Label)
    private Error: Label = null;
    @property(Node)
    private Btn: Node = null;
    @property(Node)
    private Pannel: Node = null;
    @property(Node)
    private GuideBtn: Node = null;
    @property(Label)
    private GuideTxt: Label = null;
    @property(Node)
    private FightBtn: Node = null;
    @property(Label)
    private FightTxt: Label = null;
    @property(EditBox)
    private LevelId: EditBox = null;
    @property(EditBox)
    private FightCount: EditBox = null;
    @property(Toggle)
    private UseOutAttr: Toggle = null;
    @property(Node)
    private LocalFightBtn: Node = null;
    @property(Node)
    private OnlineFightBtn: Node = null;
    @property(EditBox)
    private EquipId: EditBox = null;
    @property(Node)
    private AddEquipBtn: Node = null;
    @property(EditBox)
    private ItemId: EditBox = null;
    @property(EditBox)
    private ItemNum: EditBox = null;
    @property(Node)
    private AddItemBtn: Node = null;
    @property(EditBox)
    private GemId: EditBox = null;
    @property(EditBox)
    private GemQuality: EditBox = null;
    @property(EditBox)
    private GemPos: EditBox = null;
    @property(Node)
    private AddGemBtn: Node = null;

    private guide_formate: string;
    private fight_formate: string;

    start() {
        this.node.active = GM.DataMgr.TestToolMgr.state;
        this.Pannel.active = false;
        this.guide_formate = this.GuideTxt.string;
        this.fight_formate = this.FightTxt.string;

        // this.node.on(Node.EventType.TOUCH_END, () => this.Pannel.active = false);
        this.Btn.on(Button.EventType.CLICK, () => this.Pannel.active = !this.Pannel.active);
        this.GuideBtn.on(Button.EventType.CLICK, () => this.toggleShowGuide());
        this.FightBtn.on(Button.EventType.CLICK, () => this.changeFightSpeed());
        this.AddEquipBtn.on(Button.EventType.CLICK, () => this.addEquip());
        this.AddItemBtn.on(Button.EventType.CLICK, () => this.addItem());
        this.AddGemBtn.on(Button.EventType.CLICK, () => this.addGem());
        this.LocalFightBtn.on(Button.EventType.CLICK, () => {
            if (this.LevelId.string) {
                this.Pannel.active = false;
                const level = excel.Scene_Scene[this.LevelId.string];
                const levelData = GM.player.checkPoint.ordinary.Get(level.Scene_id);
                const fightCount = this.FightCount.string ? parseInt(this.FightCount.string) : 0;
                const waves = Utils.getWavesBayLevelId(level.Scene_id, fightCount);
                const outSoldierAttr = this.UseOutAttr.isChecked;
                const allAttrs = outSoldierAttr ? GM.player.attrSet : {
                    playerAttrs: {
                        ...GM.player.attrSet.playerAttrs,
                        15002: 0,
                        15102: 0,
                        15202: 0,
                        15302: 0,
                    },
                    soldierAttrs: GM.player.attrSet.soldierAttrs
                };
                const staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
                const startEffects = PlayerCultivateInfo.GetStartGeInfo();
                FightConfig.isTest = true;
                if (levelData.progress > 0) {
                    FightConfig.speed = Math.min(FightConfig.speed, FightConfig.maxSpeed);
                } else {
                    FightConfig.speed = 1;
                }
                GM.UIMgr.Open(UIEnum.UIFight, {
                    level,
                    fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Local, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs }
                } as any);
            } else {
                this.Error.string = '请输入关卡ID';
            }
        });
        this.OnlineFightBtn.on(Button.EventType.CLICK, () => {
            if (this.LevelId.string) {
                this.Pannel.active = false;
                const level = excel.Scene_Scene[this.LevelId.string];
                const waves = Utils.getWavesBayLevelId(level.Scene_id);
                const outSoldierAttr = this.UseOutAttr.isChecked;
                const allAttrs = outSoldierAttr ? GM.player.attrSet : {
                    playerAttrs: {
                        ...GM.player.attrSet.playerAttrs,
                        15002: 0,
                        15102: 0,
                        15202: 0,
                        15302: 0,
                    },
                    soldierAttrs: GM.player.attrSet.soldierAttrs
                };
                const staticEffects = PlayerCultivateInfo.GetstaticGeInfo();
                const startEffects = PlayerCultivateInfo.GetStartGeInfo();
                if (level.Scene_type == 5) {
                    //攻击加成
                    staticEffects.push({
                        skillId: 0,
                        count: 0,
                        geIds: [excel.Alliance_constant[49].Value1]
                    })
                }
                GM.UIMgr.Open(UIEnum.UIFight, {
                    level,
                    fightParams: { ownerId: null, playerId: GM.player.playerInfo.uid, fightType: FightType.Online, levelType: level.Scene_type, seed: 123456, expConfig: level.GameExp, staticEffects, startEffects, waves, allAttrs }
                } as any);
            } else {
                this.Error.string = '请输入关卡ID';
            }
        });

        this.updateGuideTxt();
        this.updateFightTxt();
    }

    toggleShowGuide() {
        GM.DataMgr.TestToolMgr.showGuide = !GM.DataMgr.TestToolMgr.showGuide;
        this.updateGuideTxt();
    }

    updateGuideTxt() {
        if (GM.DataMgr.TestToolMgr.showGuide) {
            this.GuideTxt.string = this.guide_formate.replace('%s', '开启');
        } else {
            this.GuideTxt.string = this.guide_formate.replace('%s', '关闭');
        }
    }

    changeFightSpeed() {
        if (GM.DataMgr.TestToolMgr.fightSpeed === 1) {
            GM.DataMgr.TestToolMgr.fightSpeed = 5;
        } else if (GM.DataMgr.TestToolMgr.fightSpeed >= 20) {
            GM.DataMgr.TestToolMgr.fightSpeed = 1;
        } else {
            GM.DataMgr.TestToolMgr.fightSpeed += 5;
        }
        this.updateFightTxt();
    }

    updateFightTxt() {
        this.FightTxt.string = this.fight_formate.replace('%d', GM.DataMgr.TestToolMgr.fightSpeed.toString());
    }

    addEquip() {
        let epuipId = +this.EquipId.string;
        if (!epuipId) {
            this.Error.string = '请输入装备ID';
            return;
        }
        let rankNum = 1;
        let stage = 1;
        let wear = 0;
        GM.Network.SendMsg(10799, { csvId: epuipId, rank: rankNum, quality: stage, equipIfUse: wear }, (proto, data: any) => {
            if (data.code == 0) {
                this.Error.string = '';
            }
        }, this);
    }

    addItem() {
        let goodId = +this.ItemId.string;
        let nums = +this.ItemNum.string;
        if (!goodId && !nums) {
            this.Error.string = '请输入道具id和数量';
            return;
        }
        GM.Network.SendMsg(10798, { item: goodId, num: nums }, (proto, data: any) => {
            if (data.code == 0) {
                this.Error.string = '';
            }
        }, this);
    }

    addGem() {
        let gemId = +this.GemId.string;
        let qualityId = +this.GemQuality.string;
        let position = +this.GemPos.string;
        if (!gemId || !qualityId || !position) {
            this.Error.string = '请输入宝石id和品质和位置';
            return;
        }
        GM.Network.SendMsg(10797, { gemId, qualityId, position }, (proto, data: any) => {
            if (data.code == 0) {
                this.Error.string = '';
            }
        }, this);
    }
}
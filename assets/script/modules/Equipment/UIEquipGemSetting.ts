import { _decorator, Button, Color, Component, instantiate, Label, Node, Sprite, tween } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UISkillDescTipUIArg } from './UISkillDescTip';
const { ccclass, property } = _decorator;

/**
 * 宝石详情页
 */
@ccclass('UIEquipGemSetting')
export class UIEquipGemSetting extends Component {
    private gemNameLab: Label = null;
    private embedPosName: Label = null;
    private numLab: Label = null;
    private quailtySprite: Sprite = null;  //可能替换成图片显示
    private gemSkillDesc: Label = null;
    private effectIconContent: Node = null;
    private seed: Node;

    // private bgSpr: Sprite = null;
    private gemBgSpr: Sprite = null;
    private gemIconSpr: Sprite = null;
    private embedPosIconSpr: Sprite = null;
    private lockSpr: Sprite = null;

    private embedNode: Node = null;
    private refineNode: Node = null;
    private refineBtn: Node = null;
    private embedBtn: Node = null;
    private lockNode: Node = null;
    private embedContentNode: Node = null;
    private skillNode: Node = null;
    private skillsNode: Node = null;
    private bgNode: Node = null;
    private maskNode: Node = null;
    private replaceNode: Node = null;
    private upGemNode: Node = null;
    private closedAreaNode: Node = null;

    private uniteId: number;
    private embedData;
    private isHitGood: boolean = false;

    protected onLoad(): void {
        this.initNode();
        this.initGemEmbedClick();
        this.embedNode.on(Button.EventType.CLICK, this.onEmbed, this);
        this.embedBtn.on(Button.EventType.CLICK, this.onEmbed, this);
        this.refineBtn.on(Button.EventType.CLICK, this.onRefine, this);
        this.lockNode.on(Button.EventType.CLICK, this.onLock, this);
        // this.bgNode.on(Node.EventType.TOUCH_START, this.onBg, this);
        this.maskNode.on(Node.EventType.TOUCH_START, this.onMask, this);
        this.closedAreaNode.children.forEach((item, index) => {
            item.on(Node.EventType.TOUCH_END, this.onClose, this);
        });
    }

    // public onBg(e: EventTouch) {
    //     //Utils.ShowTip('触发mask！！！');
    //     //e.preventSwallow = true;         
    //     let point = e.getLocation();
    //     GM.EventMgr.Emit(EquipSystem.Ins().CHECK_GEM_CLICK, point, this.onClose.bind(this));
    // }

    onClose() {
        GM.UIMgr.Close(this.node);
    }

    onMask() {
        this.maskNode.active = this.replaceNode.active = false;
    }

    setUniteId(uniteId: number) {
        this.uniteId = uniteId;
        this.updateShow();
    }

    updateShow() {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        this.showUI(gemItemDate.goodsData.id, gemItemDate.goodsData.num);
    }

    // onClose() {
    //     if (!this.isHitGood) {
    //         GM.UIMgr.Close(this.node);
    //     }
    //     this.isHitGood = false;
    // }

    start() {
        this.uniteId = this.node.getComponent(UIComponent).arg;
        this.updateShow();
    }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.embedNode = utils.getObj('Gem_details/effect/embedBtn', this.node);
        this.refineNode = utils.getObj('Gem_details/effect/refine', this.node);
        this.refineBtn = utils.getObj('refineBtn', this.refineNode);
        this.embedBtn = utils.getObj('embedBtn', this.refineNode);
        this.embedContentNode = utils.getObj('setting_list', this.node);
        this.lockNode = utils.getObj('Gem_details/Top/Btn_lock', this.node);
        this.skillNode = utils.getObj('Gem_details/effect/skillBg', this.node);
        this.skillsNode = utils.getObj('Layout', this.skillNode);
        //  this.bgSpr = utils.getObj('Gem_details/Top/bg', this.node, Sprite);
        this.gemBgSpr = utils.getObj('Gem_details/Top/icon/Box', this.node, Sprite);
        this.gemIconSpr = utils.getObj('Gem_details/Top/icon/Icon', this.node, Sprite);
        this.embedPosIconSpr = utils.getObj('Gem_details/Top/type/Icon', this.node, Sprite);
        this.lockSpr = utils.getObj('Gem_details/Top/Btn_lock', this.lockNode, Sprite);
        this.gemNameLab = utils.getObj('Gem_details/Top/Name/rd_label_type', this.node, Label);
        this.embedPosName = utils.getObj('Gem_details/Top/type/rd_label_type', this.node, Label);
        this.numLab = utils.getObj('Gem_details/Top/amount/numLab', this.node, Label);
        this.quailtySprite = utils.getObj('Gem_details/Top/quailty/quailty', this.node, Sprite);
        this.gemSkillDesc = utils.getObj('Gem_details/effect/effectLayout/Layout/label', this.node, Label);
        this.effectIconContent = utils.getObj('Gem_details/effect/skillBg/Layout', this.node);
        this.seed = instantiate(this.effectIconContent.children[0]);


        this.bgNode = utils.getObj('bg', this.node);
        this.maskNode = utils.getObj('mask', this.node);
        this.replaceNode = utils.getObj('replace_tips', this.node);
        this.closedAreaNode = utils.getObj('CloseArea', this.node);
    }

    initGemEmbedClick() {
        this.embedContentNode.children.forEach((item, index) => {
            item.on(Button.EventType.CLICK, () => {
                if (this.maskNode && this.maskNode.active && this.embedData[index]) {
                    this.sendEmbed(index);
                }
            }, this);
        });
    }

    showUI(goodId: number, num: number) {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        this.embedData = GM.player.equipSystem.getCurSuitGems().getGemsByPos(gemItemDate.position).uniteId;
        let attrData = excel.Gem_Gem[gemItemDate.gemId];
        this.showRefine(goodId);
        this.showTopUI(goodId, num, attrData);
        this.setLockSprite(gemItemDate.locked);
        this.showAttrUI(attrData);
        this.showEmbedUI(this.embedData);
    }

    showRefine(goodId: number) {
        let cfg = excel.Item_item[goodId];
        this.refineNode.active = cfg.Quality >= 5;
        this.embedNode.active = !this.refineNode.active;
    }

    showTopUI(goodId: number, num: number, attrData: excel.IGem_GemRow) {
        const gemEffects = attrData.EffectSkill;
        // const seed = instantiate(this.effectIconContent.children[0]);
        this.effectIconContent.removeAllChildren();
        //seed.active = gemEffects.length > 0;
        this.skillNode.active = gemEffects.length > 0;
        gemEffects.forEach((effect, index) => {
            if (!this.effectIconContent.children[index]) {
                const iconItem = instantiate(this.seed);
                iconItem.parent = this.effectIconContent;
            }
            this.effectIconContent.children[index].off(Node.EventType.TOUCH_END);
            this.effectIconContent.children[index].on(Node.EventType.TOUCH_END, () => GM.UIMgr.Open(UIEnum.UISkillDescTip, { skillId: effect } as UISkillDescTipUIArg))
            const skillIcon = excel.Core_Core[effect]?.Res;
            Utils.setSpriteFrame(this.effectIconContent.children[index].getChildByName('icon'), skillIcon, SpriteType.coreIcon);
        })
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        let itemInfo = Utils.getItemInfo(goodId);
        let qualityInfo = Utils.getQualityInfo(itemInfo.Item_id);
        const positionInfo = Utils.getPositionInfo(gemItemDate.position);
        this.gemNameLab.string = positionInfo.name + '·' + itemInfo.Name;
        this.embedPosName.string = positionInfo.name;
        // this.quailtyName.string = qualityInfo.Name;
        // this.quailtyName.color = color(qualityInfo.QualityColor);
        Utils.setSpriteFrame(this.quailtySprite, qualityInfo.QualityString, SpriteType.quaility);

        this.numLab.string = `${num}`;
        // Utils.setSpriteFrame(this.node.getChildByPath("Gem_details").getComponent(Sprite), qualityInfo.QualityDiFrame, SpriteType.quaility);
        Utils.setSpriteFrame(this.gemBgSpr, qualityInfo.QualityFrame, SpriteType.quaility);
        Utils.setSpriteFrame(this.gemIconSpr, itemInfo.Icon, SpriteType.icon);
        Utils.setSpriteFrame(this.node.getChildByPath("Gem_details").getComponent(Sprite), qualityInfo.QualityDiFrame, SpriteType.quaility);

        Utils.setSpriteFrame(this.embedPosIconSpr, positionInfo.path);
    }

    setLockSprite(lock: boolean) {
        this.lockNode.children[0].active = lock;
    }

    showAttrUI(cfg: excel.IGem_GemRow) {
        if (!cfg) { return };
        const attrs = cfg.Gem_Attr;
        let desc = cfg.GemDesc;
        let index = 0;
        desc = desc.replace(/%d/g, () => {
            let attr: excel.IAttr_AttrRow = excel.Attr_Attr[attrs[index][0]];
            let replaceValue: string = "";
            if (attr.IsTime) {
                replaceValue = attr.valuetype == 1 ? (attrs[index][1] / attr.IsTime).toString() : (attrs[index][1] / attr.IsTime) / 100 + '%';
            } else {
                replaceValue = attr.valuetype == 1 ? attrs[index][1].toString() : attrs[index][1] / 100 + '%';
            }
            index++;
            return replaceValue;
        })
        this.gemSkillDesc.string = desc;
        // this.skillNode.active = true;

        // if (cfg.skills) {       //生效技能
        //     let thisObj = this;
        //     let children = this.skillsNode.children;
        //     let seedNode = children[0];
        //     seedNode.active = false;
        //     cfg.skills.forEach((value, index) => {
        //         let item = children[index];
        //         if (!item) {
        //             item = instantiate(seedNode);
        //             item.parent = this.skillsNode;
        //         }
        //         item.active = true;
        //         Utils.setSpriteFrame(item.getComponent(Sprite), value.icon);
        //         if (!item.hasEventListener(Button.EventType.CLICK)) {
        //             item.on(Button.EventType.CLICK, () => {
        //                 Utils.ShowTip('技能详情页');
        //             }, thisObj);
        //         }
        //     });
        // } else {
        //     this.skillNode.active = false;
        // }
    }

    showEmbedUI(embedData: any[]) {
        this.embedContentNode.children.forEach((item, index) => {
            if (!embedData || !embedData[index]) {
                this.setEmbedItemVisible(item, false);
            } else {
                this.updateSingleEmbedGem(item, embedData[index]);
            }
        });
    }

    setEmbedItemVisible(item: Node, show: boolean) {
        let noneNode = item.getChildByPath('label_noset');
        let iconNode = item.getChildByPath('Icon');
        let effectNode = item.getChildByPath('label_effect');
        noneNode.active = !show;
        iconNode.active = effectNode.active = !noneNode.active;
    }

    SaveUpGem(item: Node, checkGemId: number) {

        let curInfo = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        if (
            excel.Gem_Gem[curInfo.gemId]?.Gem_Attr?.length &&
            excel.Gem_Gem[checkGemId]?.Gem_Attr?.length &&
            excel.Gem_Gem[curInfo.gemId].Gem_Attr[0][0] === excel.Gem_Gem[checkGemId].Gem_Attr[0][0] &&
            excel.Gem_Gem[curInfo.gemId].quality < excel.Gem_Gem[checkGemId].quality
        ) {
            this.upGemNode = item;
            return;
        }
        if (curInfo.gemId === checkGemId) {
            this.upGemNode = item;
            return;
        }
    }
    updateSingleEmbedGem(item, uniteId) {
        this.setEmbedItemVisible(item, true);

        if (uniteId) {
            let info = GM.player.equipSystem.gemInfo.Get(uniteId);
            this.SaveUpGem(item, info.gemId);
            let icon = item.getChildByPath('Icon').getComponent(Sprite)
            let desc = item.getChildByPath('label_effect').getComponent(Label);
            Utils.setSpriteFrame(icon, excel.Item_item[info.qualityId].Icon, SpriteType.icon);
            let gemDesc = excel.Gem_Gem[info.gemId]?.GemDesc;
            const attrs = excel.Gem_Gem[info.gemId]?.Gem_Attr;
            let index = 0;
            gemDesc = gemDesc.replace(/%d/g, () => {
                let attr: excel.IAttr_AttrRow = excel.Attr_Attr[attrs[index][0]];
                let replaceValue: string = "";
                if (attr.IsTime) {
                    replaceValue = (attrs[index][1] / attr.IsTime).toString();
                } else {
                    replaceValue = attr.valuetype == 1 ? attrs[index][1].toString() : attrs[index][1] / 100 + '%';
                }
                index++;
                return replaceValue;
            })
            desc.string = gemDesc ?? '没有配置表数据';
        }
    }

    onEmbed() {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        if (gemItemDate.canUse) {
            GM.AudioMgr.playOneShot(`SoundRes/UI/穿戴宝石`); //播放音效
            // Utils.ShowTip('镶嵌');
            let { index, replace } = this.canReplace();
            if (index >= 0) {
                if (replace) {
                    return this.sendEmbed(index);
                }
            } else {
                let isOver = GM.player.equipSystem.getCurSuitGems().getGemsByPos(gemItemDate.position).isOver();
                if (isOver) {   //替换
                    this.maskNode.active = this.replaceNode.active = true;
                } else {
                    this.sendEmbed(-1);
                }
            }
        } else {
            if (this.upGemNode) {
                //闪红
                this.ShowRedEffect();
            }
            Utils.ShowTip('同一装备无法镶嵌相同技能的宝石');
        }
    }
    ShowRedEffect(): void {
        let sprite: Sprite = this.upGemNode.getComponent(Sprite);
        let count: number = 4;
        let Tween = () => {
            if (count-- > 0) {
                return tween(sprite).to(0.1, { color: Color.RED }).call(() => {
                    tween(sprite).to(0.1, { color: Color.WHITE }).call(() => {
                        let tween = Tween();
                        if (tween) { tween.start() };
                    }).start()
                });
            } else {
                return null;
            }
        }
        Tween().start();
    }
    sendEmbed(partIndex: number) {
        GM.Network.SendMsg(10705, { pos: partIndex, uniteId: this.uniteId }, (proto, data: any) => {
            if (data.code == 0) {
                // if (partIndex == -1) {
                //     Utils.ShowTip('镶嵌成功');
                // } else {
                //     Utils.ShowTip('替换成功');
                // }
                // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_WEAR_EQUIP, ids);
                // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_BAG_GEM);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    canReplace() {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        const gemInfo = excel.Gem_Gem[gemItemDate.gemId];
        const gemAttrs = gemInfo.Gem_Attr;
        const uniteIds = GM.player.equipSystem.getCurSuitGems().getGemsByPos(gemItemDate.position).uniteId;
        let index = -1;
        let replace = false;
        for (let [i, item] of uniteIds.entries()) {
            if (!item) continue;
            const gemid = GM.player.equipSystem.gemInfo.Get(item).gemId;
            if (excel.Gem_Gem[gemid].Gem_Type == gemInfo.Gem_Type) {
                index = i;
                if (excel.Gem_Gem[gemid].quality < gemInfo.quality) {
                    replace = true;
                } else {
                    // TODO 提示特效
                    Utils.ShowTip('同一装备无法镶嵌相同技能的宝石');
                }
                break;
            }
        }

        return { index, replace };
    }

    onRefine() {
        const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
        if (gemItemDate.used && gemItemDate.goodsData.num === 1) {
            Utils.ShowTip('已穿戴的宝石无法洗练');
        } else {
            GM.UIMgr.Open(UIEnum.UIEquipGemRefineTip, this.uniteId as any);
            GM.UIMgr.Close(this.node);
        }
    }

    onLock() {
        GM.Network.SendMsg(10707, { uniteId: this.uniteId }, (proto, data: any) => {
            if (data.code == 0) {
                const gemItemDate = GM.player.equipSystem.getGemItemDataById(this.uniteId);
                this.setLockSprite(gemItemDate.locked);
                Utils.ShowTip(gemItemDate.locked ? '锁定成功' : '解锁成功');
                // GM.EventMgr.Emit(EquipSystem.Ins().UPDATE_BAG_GEM);
            }
        }, this);
    }
}
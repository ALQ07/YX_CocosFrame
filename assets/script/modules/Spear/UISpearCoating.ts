import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { it } from 'node:test';
import { SuccessPageIndex, UIGreatItemRiseSuccess } from '../Common/Item/UIGreatItemRiseSuccess';
import { Sperar6 } from '../RedPointList/Sperar6';
import { Sperar7 } from '../RedPointList/Sperar7';
import { Sperar8 } from '../RedPointList/Sperar8';
import { Sperar5 } from '../RedPointList/Sperar5';
const { ccclass, property } = _decorator;
/**枪械涂装界面 */
@ccclass('UISpearCoating')
export class UISpearCoating extends Component {
    private weaponNameLab: Label = null;
    private damageRateLab: Label = null;
    private damageNameLab: Label = null;
    private hasWeaponLab: Label = null;
    private costWeaponLab: Label = null;
    private totalRateLab: Label = null;

    private weaponAnimNode: Node = null;    //后续看是动画还是图片
    private unlockBtn: Node = null;         //解锁按钮
    private refitBtn: Node = null;          //改装按钮
    private unequipBtn: Node = null;        //卸下按钮
    private equipBtn: Node = null;          //装备按钮
    private starsNode: Node = null;
    private lockNode: Node = null;
    private contentNode: Node = null;
    private weaponIconSpr: Node = null;

    private unlockRed: Node;
    private refitRed: Node;
    private equipRed: Node;

    private _curId: number = 0;     //当前的武器皮肤id
    private _data: any;
    private _totalRate: number;
    private _isSkinIndex: number = 0; // 当前选择皮肤的下标


    protected onLoad(): void {
        this.initNode();
        this.initEvent();
        this._data = this.getListData();

    }

    private getListData() { //品质排序         
        let hasKeys = [];
        let hasName = [];
        let unlockData = [];
        this._totalRate = 0;

        Object.values(GM.player.spearTrainingList).forEach((value, index) => {
            if (index > 1) {
                hasKeys.push(+value);
                let cfg = excel.Spear_SpearSkin[value];
                hasName.push(cfg.Name);
                let damageRate = (cfg.Attr[0][1] / 100);
                this._totalRate += damageRate;
                unlockData.push({ id: value, value: cfg });
            }

        });
        unlockData.sort(this.sortByQuality);

        let lockData = [];
        Object.keys(excel.Spear_SpearSkin).forEach((key, index) => {
            let info = excel.Spear_SpearSkin[parseInt(key)];
            if (hasKeys.indexOf(parseInt(key)) == -1 && hasName.indexOf(info.Name) == -1) {
                hasName.push(info.Name);
                lockData.push({ id: parseInt(key), value: info });
            }
        })
        lockData.sort(this.sortByQuality);

        unlockData = unlockData.concat(lockData);
        if (this._curId == 0) this._curId = unlockData[0].id;

        unlockData.forEach((it, itIndext) => {
            if (excel.Spear_SpearSkin[this._curId].Name == it.value.Name) {
                this._isSkinIndex = itIndext;
                this._curId = it.id;
            }
        })
        return unlockData;
    }

    sortByQuality(a, b): number {
        if (a.Quality == b.Quality) {
            return a.id - b.id
        } else {
            return a.Quality - b.Quality;
        }

    }

    start() {
        this.showUI(this._data[this._isSkinIndex]);
    }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.weaponNameLab = utils.getObj('Skin/skinname/Label', this.node, Label);
        this.damageRateLab = utils.getObj('Skin/damageRateLab', this.node, Label);
        this.damageNameLab = utils.getObj('Skin/damageName', this.node, Label);
        this.hasWeaponLab = utils.getObj('Skin/cost/Label', this.node, Label);
        this.costWeaponLab = utils.getObj('Skin/cost/Label-001', this.node, Label);
        this.totalRateLab = utils.getObj('Skin/Attr/Label-001', this.node, Label);
        this.weaponAnimNode = utils.getObj('Skin/skinshow', this.node);
        this.unlockBtn = utils.getObj('Skin/btn_lock', this.node);
        this.refitBtn = utils.getObj('Skin/btn_gaizhuang', this.node);
        this.unequipBtn = utils.getObj('Skin/btn_unequip', this.node);
        this.equipBtn = utils.getObj('Skin/btn_equip', this.node);
        this.starsNode = utils.getObj('Skin/stars', this.node);
        this.lockNode = utils.getObj('Skin/cost', this.node);
        this.contentNode = utils.getObj('list/view/content', this.node);
        this.weaponIconSpr = utils.getObj('Skin/cost/weaponIcon', this.node);

        this.unlockRed = utils.getObj('red', this.unlockBtn);
        this.refitRed = utils.getObj('red', this.refitBtn);
        this.equipRed = utils.getObj('red', this.equipBtn);
    }

    initEvent() {
        this.unlockBtn.on(Button.EventType.CLICK, () => {
            let config = excel.Spear_SpearSkin[this._curId];
            let haveNum = GM.player.bagMap.Get(config.Cost[0][0])?.itemNum as number || 0;
            if (haveNum < config.Cost[0][1]) {
                Utils.ShowTip(Utils.getText(100001));
                return;
            }

            GM.Network.SendMsg(10750, { Id: this._curId, Op: 1 }, (proto: number, data: any) => {
                if (data.code == 0) {
                    GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, { itemId: this._curId, lastChangeId: 0, curChangeId: this._curId, pageIndex: SuccessPageIndex.spearSkin } as any)
                }
            }, this);
        }, this);

        this.refitBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UISpearCoatTip, this._curId as any);
        }, this);

        this.unequipBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(10750, { Id: this._curId, Op: 4 }, (proto: number, data: any) => {

            }, this);
        }, this);

        this.equipBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(10750, { Id: this._curId, Op: 3 }, (proto: number, data: any) => {

            }, this);
        }, this);

        GM.EventMgr.Listen([10750], (proto: number, data: any) => {
            if (data.code == 0) {      //激活成功
                this._data = this.getListData();
                this.showWarehouse();
                this.showUI(this._data[this._isSkinIndex]);
            }
        }, this);

        this.weaponIconSpr.on(Button.EventType.CLICK, () => {
            let config = excel.Spear_SpearSkin[this._curId];
            GM.UIMgr.Open(UIEnum.UISpearItemTip, config.Cost[0][0] as any);
        }, this);
    }

    showUI(data) {
        this.totalRateLab.string = `${this._totalRate.toFixed(1)}%`;    //已有的所有枪械的增幅总数        
        this.showTop(data);
        this.showWarehouse();
        this.updateRed();
    }

    showTop(data) {
        let cfg: excel.ISpear_SpearSkinRow = data.value;
        this._curId = data.id;
        let unLock = cfg.Stage > 0;
        this.weaponAnimNode;
        this.starsHandler(cfg.Stage);

        this.lockNode.active = !unLock;
        this.weaponNameLab.string = cfg.Name;
        if (cfg.Attr.length <= 0) {
            let oneCfg = excel.Spear_SpearSkin[cfg.ID + 1];
            let attrCfg = excel.Attr_Attr[oneCfg.Attr[0][0]];
            let damageRate = (oneCfg.Attr[0][1] / 100).toFixed(1)
            this.damageRateLab.string = `${damageRate}%`;
            this.damageNameLab.string = attrCfg.name;
        } else {
            let attrCfg = excel.Attr_Attr[cfg.Attr[0][0]];
            let damageRate = (cfg.Attr[0][1] / 100).toFixed(1)
            this.damageRateLab.string = `${damageRate}%`;
            this.damageNameLab.string = attrCfg.name;
        }


        this.unequipBtn.active = GM.player.spearTrainingList[1] && GM.player.spearTrainingList[1] == data.id;
        this.equipBtn.active = !this.unequipBtn.active && unLock;
        this.unlockBtn.active = !unLock;
        this.refitBtn.active = unLock;

        if (!unLock) {          //未解锁
            Utils.setSpriteFrame(this.weaponIconSpr, cfg.SkinRes);
            let costId = cfg.Cost[0][0];
            let limitCostNum = cfg.Cost[0][1];
            let hasCostNum = GM.player.getItemNum(costId);

            this.hasWeaponLab.string = `` + hasCostNum;
            this.hasWeaponLab.color = hasCostNum >= limitCostNum ? color('#ffffff') : color('#EE0000');
            this.costWeaponLab.string = `/${limitCostNum}`;
        }
    }

    showWarehouse() {
        let allSkin: number[] = [];
        Object.values(GM.player.spearTrainingList).forEach((id, index) => {
            if (index > 1) {
                allSkin.push(id);
            }
        })
        this._data.forEach((item, index) => {
            let temp = this.contentNode.children[index];
            if (!temp) {
                temp = instantiate(this.contentNode.children[0]);
                temp.parent = this.contentNode;
            }

            let Quality = temp.getChildByPath('quality');
            let Icon = temp.getChildByPath('Mask/icon');
            let Lock = temp.getChildByPath('lock');
            let Check = temp.getChildByPath('check');
            let Stars = temp.getChildByPath('start');
            let Dress = temp.getChildByPath('dress');
            let Red = temp.getChildByPath('red');
            Lock.active = false;
            Red.getComponent(Sperar5).setId(item.value.ID);

            Dress.active = item.id == (GM.player.spearTrainingList[1] ?? 0);
            let qualityConfig = excel.Quality_quality[item.value.Quality]
            Utils.setSpriteFrame(Quality, qualityConfig.QualityBg, SpriteType.quailityIcon);
            Utils.setSpriteFrame(Icon, item.value.SkinRes);
            if (!allSkin.includes(item.value.ID)) {
                Lock.active = true;
            }
            Check.active = item.value.ID == this._curId;
            Stars.children.forEach((start, index) => {
                start.children[0].active = index < item.value.Stage;
            })

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                this._curId = item.value.ID;
                this.showTop(item);
                this.updateRed();
                //this.setWareHouseSelectHandler(index);
                this.contentNode.children.forEach((children, index) => {
                    children.getChildByPath('check').active = this._data[index].id == this._curId;
                })
            }, this);

        })
        // let cloop = this.listNode.getComponent(CLoopScroll);
        // cloop.setUpdateItem((itemData: any, itemNode: Node, index: number) => {
        //     let select = GM.player.spearTrainingList[1] && GM.player.spearTrainingList[1] == itemData.id;
        //     const thisObj = this;
        //     itemNode.getComponent(Goods).init(itemData.value.Cost[0], {
        //         num: 0,
        //         onClick: () => {
        //             thisObj.showTop(itemData);
        //             thisObj.setWareHouseSelectHandler(index);
        //         }
        //     }).setSelected(select);
        // });
        // cloop.updateData(this._data);
    }

    // setWareHouseSelectHandler(selectIndex: number) {
    //     this.contentNode.children.forEach((item, index) => {
    //         if (item.active)
    //             item.getComponent(Goods).setSelected((index - 1) === selectIndex);
    //     });
    // }

    starsHandler(starLv: number) {
        this.starsNode.children.forEach((item, index) => {
            item.children[1].active = index < starLv;
        })
    }

    upStartTypeCheck() {        //升星的消耗类型检测处理
        let cfg = excel.Spear_SpearSkin[this._curId];
        let cost1Id = cfg.Cost[0][0];
        let cost1Num = cfg.Cost[0][1];
        let cost2Id = cfg.CostReplace[0][0]
        let cost2Num = cfg.CostReplace[0][1];
        if (GM.player.getItemNum(cost1Id) >= cost1Num) {
            return 1;
        } else if (GM.player.getItemNum(cost2Id) >= cost2Num) {
            return 2;
        } else {
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        }
    }

    updateRed() {
        this.unlockRed.getComponent(Sperar6).setId(this._curId);
        this.refitRed.getComponent(Sperar7).setId(this._curId);
        this.equipRed.getComponent(Sperar8).setId(this._curId);
    }
}
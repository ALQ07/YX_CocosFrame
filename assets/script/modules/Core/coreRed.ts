import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UICore } from './UICore';
const { ccclass, property } = _decorator;

@ccclass('coreRed')
export class coreRed extends RedPointBase {
    private coreId: number;
    private currencyId: number;
    private coreCostId: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
    }
    public Init(coreId: number) {
        this.SetCoreId(coreId);
    }
    SetCoreId(coreId: number) {
        this.coreId = coreId;
        this.currencyId = excel.Core_CoreLevel[coreId].LevelCost[0][0];
        this.coreCostId = excel.Core_CoreLevel[coreId].LevelCost[1][0];
        this.id = this.coreId;
        this.redName = "coreRed";
        this.list = [
            'player.bagMap.' + this.currencyId.toString() + '.itemNum',
            'player.bagMap.' + this.coreCostId.toString() + '.itemNum',
            'coreRedRefresh'
        ];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.coreInfo.coreAttr[this.coreId]) {
            return 0;
        }
        let levelArray: number[][] = excel.Core_CoreLevel[this.coreId + GM.player.coreInfo.coreAttr[this.coreId] - 1].LevelCost;
        if (!levelArray.length) {
            //已经满级
            return 0;
        }
        let curFragment: number = GM.player.bagMap[this.coreCostId] ? GM.player.bagMap[this.coreCostId].itemNum : 0;
        let needFragment: number = levelArray[1][1];
        let curCurrency: number = GM.player.bagMap[this.currencyId] ? GM.player.bagMap[this.currencyId].itemNum : 0;
        let needCurrency: number = levelArray[0][1];
        //显示
        if (curFragment >= needFragment && curCurrency >= needCurrency) {
            if (UICore.coreRed.get(this.coreId) == false) {
                //之前进入了
                return 0;
            }
            return 1;
        }
        //重置状态
        UICore.coreRed.set(this.coreId, true);
        //隐藏
        return 0;
    }
}



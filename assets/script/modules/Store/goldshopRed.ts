import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
const { ccclass, property } = _decorator;

@ccclass('goldshopRed')
export class goldshopRed extends RedPointBase {
    private shopRow: excel.IShop_shopRow;
    constructor() {
        super();
    }
    public Init(coreId: number) {
        this.type = eRedPointType.Normal;
        this.SetCoreId(coreId);
    }
    SetCoreId(shopId: number) {
        this.shopRow = excel.Shop_shop[shopId];
        this.id = shopId;
        this.redName = "goldRedpoint";
        this.list = [
            'player.mallSystem.mallInfo.' + this.shopRow.ID.toString() + '.Purchased',
        ];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (this.shopRow.Buytype == 2) {
            //每日免费
            let buytimes: number = GM.player.mallSystem.mallInfo[this.shopRow.ID] ? GM.player.mallSystem.mallInfo[this.shopRow.ID].Purchased : 0;
            if (buytimes < this.shopRow.Buytimes) {
                return 1;
            }
            return 0;
        }
        return 0

    }
}



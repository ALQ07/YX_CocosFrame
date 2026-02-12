import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Mecha2 } from './Mecha2';
const { ccclass, property } = _decorator;

//机甲功能总红点
@ccclass('RPL Mecha1')
export class Mecha1 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Mecha1";
        this.list = [
            ...this.getList(),
        ];
    }
    protected getList() {
        return Object.values(excel.Mecha_Mecha).map(one => [Mecha2, [one.ID]]);
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}
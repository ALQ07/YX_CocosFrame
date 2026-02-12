import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { Mecha7 } from './Mecha7';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

//机甲技能升级总红点
@ccclass('RPL Mecha6')
export class Mecha6 extends RedPointBase {
    Init(id) {
        this.id = id;
        this.redName = "Mecha6";
        this.list = [
            ...this.getList(),
        ];
    }
    protected getList() {
        let list: any[] = [];
        Object.values(excel.Mecha_MechaSkill).forEach(item => {
            if (item.MechaID == this.id && item.SkillType == 1) {
                list.push([Mecha7, [item.ID]]);
            }
        })
        return list;
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}



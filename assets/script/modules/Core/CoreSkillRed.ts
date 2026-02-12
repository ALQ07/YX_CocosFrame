import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { CoreSaveActive } from './CoreSaveActive';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('CoreSkillRed')
export class CoreSkillRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSkillRed";
        this.list = ['RemoveCoreTip', 'AddCoreTip']
    }
    // init(type: number) {
    //     this.type = type;
    // }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (CoreSaveActive.HaveState()) {
            return 1
        }
        return 0;
    }
}



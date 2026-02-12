import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { CoreSaveActive } from './CoreSaveActive';
const { ccclass, property } = _decorator;

@ccclass('CoreSignalRed')
export class CoreSignalRed extends RedPointBase {
    SkinId: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSignalRed";
        this.list = ['RemoveCoreTip', 'AddCoreTip']
    }
    Init(SkinId: number) {
        this.SkinId = SkinId;
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (CoreSaveActive.HaveSingalState(this.SkinId)) {
            return 1
        }
        return 0;
    }
}



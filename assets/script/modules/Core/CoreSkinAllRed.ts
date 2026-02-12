import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { CoreSkinRed } from './CoreSkinRed';
import { CoreSkillRed } from './CoreSkillRed';
const { ccclass, property } = _decorator;

@ccclass('CoreSkinAllRed')
export class CoreSkinAllRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "CoreSkillRed";
        this.list = [[CoreSkinRed], [CoreSkillRed]];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}

import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { PlayerSkinSaveActive } from './PlayerSkinSaveActive';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkillRed')
export class PlayerSkillRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "PlayerSkillRed";
        this.list = ['RemovePlayerTip', 'AddPlayerTip']
    }

    // init(type: number) {
    //     this.type = type;
    // }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (PlayerSkinSaveActive.HaveState()) {
            return 1
        }
        return 0;
    }
}



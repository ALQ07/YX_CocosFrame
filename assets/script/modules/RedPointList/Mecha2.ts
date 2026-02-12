import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { Mecha3 } from './Mecha3';
import { Mecha4 } from './Mecha4';
import { Mecha5 } from './Mecha5';
import { Mecha6 } from './Mecha6';
import { Mecha8 } from './Mecha8';
const { ccclass, property } = _decorator;

//单个机甲总红点
@ccclass('RPL Mecha2')
export class Mecha2 extends RedPointBase {
    Init(id) {
        this.id = id;
        this.redName = "Mecha2";
        this.list = [
            [Mecha3, [this.id]],
            [Mecha4, [this.id]],
            [Mecha5, [this.id]],
            [Mecha6, [this.id]],
            [Mecha8, [this.id]],
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}



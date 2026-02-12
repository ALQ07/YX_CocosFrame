import { _decorator, Component, Node } from 'cc';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkinSaveActive')
export class PlayerSkinSaveActive {

    static skillRed: Set<number> = new Set<number>();
    public static SaveState(skinId: number): void {
        this.skillRed.add(skinId);
        GM.EventMgr.Emit('AddPlayerTip')
        //  Utils.setLocalDataByUid('CoreSkill', GM.player.playerInfo.uid.toString(), skinId);
    }
    public static HaveSingalState(skinId: number): boolean {
        return this.skillRed.has(skinId);
        // return Utils.getLocalDataByUid('CoreSkill', GM.player.playerInfo.uid.toString());
    }
    public static HaveState(): boolean {
        return this.skillRed.size > 0 ? true : false;
        // return Utils.getLocalDataByUid('CoreSkill', GM.player.playerInfo.uid.toString()).length;
    }
    public static RemoveTip(): void {
        this.skillRed.clear();
        GM.EventMgr.Emit('RemovePlayerTip')
        // Utils.getLocalDataByUid('CoreSkill', GM.player.playerInfo.uid.toString()).length = 0;
    }
}


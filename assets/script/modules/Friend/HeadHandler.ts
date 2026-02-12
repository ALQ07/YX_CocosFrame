import { _decorator, Component, Label, LabelComponent, Node, Sprite } from 'cc';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

export interface HeadData {
    level?: number
    power?: number
    sex?: number
    server?: number
    headIconPath?: string
    headFramePath?: string
    name: string
}

/**头像框处理 */
@ccclass('HeadHandler')
export class HeadHandler extends Component {
    /**头像框图片 */
    @property(Sprite) private headFrameSpr: Sprite = null;
    /**头像图片 */
    @property(Sprite) private headIconSpr: Sprite = null;
    /**性别图片 */
    @property(Sprite) private sexIconSpr: Sprite = null;
    /**玩家等级 */
    @property(Label) private level: Label = null;
    /**玩家信息显示 */
    @property(Label) private playerInfo: Label = null;
    /**玩家战力 */
    @property(Label) private playerPower: Label = null;

    protected onLoad(): void {
        //this.showUI();        
    }

    start() { }

    update(deltaTime: number) { }

    public showUI(headData: HeadData) {
        // Utils.setSpriteFrame(this.headFrameSpr, headData.headFramePath);
        // Utils.setSpriteFrame(this.headIconSpr, headData.headIconPath);
        this.level.string = headData.level + '';
        this.playerInfo.string = headData.name + (headData.server ? `${headData.server}服` : '');

        if (this.isDo(this.sexIconSpr, headData.sex)) {
            Utils.setSpriteFrame(this.sexIconSpr, headData.sex ? '' : '');
        }

        if (this.isDo(this.playerPower, headData.power)) {
            this.playerPower.string = headData.power + '';
        }
    }

    isDo(obj: Node | Component, value: any) {
        return obj && !!value;
    }
}



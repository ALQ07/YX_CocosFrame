import { _decorator, Component, instantiate, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from './Item/Goods';
import GM from 'db://assets/GM/GM';
const { ccclass, property } = _decorator;

@ccclass('UIGetRewards')
export class UIGetRewards extends Component {
    private Content: Node;

    protected onLoad(): void {
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        GM.AudioMgr.playOneShot(`SoundRes/UI/恭喜获得`); //播放音效
    }

    protected start(): void {
        const arg = this.node.getComponent(UIComponent).arg;
        Object.keys(arg).forEach((id: string, index: number) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            temp.active = true;
            temp.getComponent(Goods).init(parseInt(id), { num: arg[id] });
        });
    }
}



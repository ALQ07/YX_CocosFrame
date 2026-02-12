import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import Fighting from '../../../plugin/Fighting/Fighting';
import { FightPlayerMgr } from '../../../plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { GEffectLib } from '../../../plugin/GAS/GASGen/GEffectLib';
import { SkillList } from '../../../plugin/GAS/GASGen/GSkillLib';
const { ccclass, property } = _decorator;

@ccclass('UITools')
export class UITools extends Component {
    private _gameEffects: number[] = [];
    private checkStatus: number;
    private skillId: number;
    @property(Node) private bg: Node = null;
    @property(Node) private skills: Node = null;
    @property(Node) private effects: Node = null;

    start() {
        this.initEffects();
        this.initSkills();
        this.bg.active = false;
    }

    initEffects() {
        this._gameEffects = Object.keys(GEffectLib.GameplayEffectMap).map(key => parseInt(key)).filter(id => !GEffectLib.GameplayEffectMap[id].SharedInstance.Description.startsWith('0|'));
    }

    initSkills() {
        const template = instantiate(this.skills.children[0]);
        Object.values(SkillList).forEach((one, index) => {
            let item = this.skills.children[index];
            if (!item) {
                item = instantiate(template);
                this.skills.addChild(item);
            }
            item.getChildByName('Label').getComponent(Label).string = one.name;
            item.on(Button.EventType.CLICK, () => {
                this.skillId = one.id;
                this.setPageInfo();
            }, this);
        });
    }

    openPage(_, data) {
        this.bg.active = !this.bg.active;
        this.checkStatus = parseInt(data);
        this.setPageInfo();
    }

    closePage() {
        this.bg.active = false;
    }

    setPageInfo() {
        const template = instantiate(this.effects.children[0]);
        this.effects.removeAllChildren();
        template.active = false;
        this.effects.addChild(template);
        if (this.checkStatus == 0) {
            this.skills.parent.active = true;
            const effects = this._gameEffects.filter(id => GEffectLib.GameplayEffectMap[id].SharedInstance.Description.startsWith(`${this.skillId}|`));
            for (let [i, v] of effects.entries()) {
                if (!this.effects.children[i]) {
                    const newItem = instantiate(this.effects.children[0]);
                    newItem.parent = this.effects;
                }
                let item: Node = this.effects.children[i];
                item.active = true;
                item.getChildByName('Label').getComponent(Label).string = GEffectLib.GameplayEffectMap[v].SharedInstance.Description.replace(`${this.skillId}|`, '');
                item.off(Button.EventType.CLICK);
                item.on(Button.EventType.CLICK, () => {
                    this.bg.active = false;
                    Fighting.Instance.chooseSkill([{ skillId: this.skillId, count: this.skillId === v ? 1 : 0, geIds: [v] }]);
                }, this);
            }
        } else {
            this.skills.parent.active = false;
            const asc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);
            asc.GameplayEffectContainer.GameplayEffects().forEach((effect, i) => {
                if (!this.effects.children[i]) {
                    const newItem = instantiate(this.effects.children[0]);
                    newItem.parent = this.effects;
                }
                let item: Node = this.effects.children[i];
                item.active = true;
                item.getChildByName('Label').getComponent(Label).string = effect.GameplayEffect.Description;
            })
        }
    }

    protected update(dt: number): void {
        if (this.bg.active) {
            if (this.checkStatus == 1) {
                this.setPageInfo();
            }
        }
    }
}



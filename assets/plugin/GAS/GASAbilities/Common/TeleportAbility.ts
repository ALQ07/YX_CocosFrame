import FightConfig from "../../../Fighting/FightConfig";
import { Random } from "../../../Fighting/Math";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FireLineMgr } from "../../../FightMgr/FireLineMgr/FireLineMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { UnitType } from "../../../FightUtils";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 传送
export class TeleportAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new TeleportAbilitySpec(this, owner);
    }
}

class TeleportAbilitySpec extends AbilitySpec {

    private type: number = 0;
    private timer: number = 0;

    protected AbilityTick(dt: number): void {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        if (this.type != 5 || !triggerGeData.unitParams[2]) return;
        if (this.type == 5 && triggerGeData.unitParams[2]) {
            this.timer += dt;
        }
        if (this.timer >= triggerGeData.unitParams[2] / 1000) {
            this.execute(MonsterMgr.Instance.monsterList);
            this.timer = 0;
        }
    }

    public ActivateAbility(): void {

    }

    public OnEnableAbility(): void {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        this.type = triggerGeData.unitParams[0];
        triggerGeData.forceTrigger.forEach((trigger, index) => {
            const triggerList = [];
            if (triggerGeData.forceTarget.length > 0) {
                triggerGeData.forceTarget.forEach(target => {
                    triggerList.push(`${trigger}-${target}`);
                });
            } else {
                triggerList.push(trigger);
            }
            FightEventMgr.Instance.Listen(triggerList, (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const monster: UnitType = msgdata.target;
                if (this.type == 5 && triggerGeData.unitParams[2]) return;
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                let monsters = [monster];
                if (this.type == 5 && triggerGeData.unitParams[1] == 1) {
                    monsters = MonsterMgr.Instance.monsterList;
                }
                this.execute(monsters);
            }, this);
        });
    }

    execute(monsters: UnitType[]) {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        for (let target of monsters) {
            let distance = 0;
            if (this.type != 5) {
                distance = triggerGeData.unitParams[1] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[2]) : triggerGeData.unitParams[2];
            }
            let newX = target.position.x;
            let newY = target.position.y;
            switch (this.type) {
                case 1: newY -= distance; break;
                case 2: newY += distance; break;
                case 3: newX -= distance; break;
                case 4: newX += distance; break;
                case 5:
                    newX = Random.getUniformInt(-FightConfig.width / 2 + target.size.width, FightConfig.width / 2 - target.size.width);
                    newY = Random.getUniformInt(FireLineMgr.Instance.fireLinePos + target.asc.GetAttributeCurrentValue(GAttrLib.AttackRange), FightConfig.height / 2);
                    break;
            }
            if (newY >= FightConfig.height / 2) newY = FightConfig.height / 2 - target.size.height;
            if (newY <= FireLineMgr.Instance.fireLinePos) newY = FireLineMgr.Instance.fireLinePos + target.size.height;
            const originalSpeed = target.speed;
            target.speed = 0;
            target.targetPos = {
                x: newX,
                y: newY
            };
            this.move(target, originalSpeed);
        }
    }

    move(monster: UnitType, originalSpeed: number) {
        monster.moveComponent.addMoveCallBack((dt: number) => {
            if (!monster.targetPos) return;
            const speed = 1500;
            const dx = monster.targetPos.x - monster.position.x;
            const dy = monster.targetPos.y - monster.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy)
            if (distance <= dt * speed + 0.01) {
                monster.position = monster.targetPos;
                monster.targetPos = null;
                monster.speed = originalSpeed;
                return;
            }
            const dirX = dx / distance;
            const dirY = dy / distance;
            monster.position.x += dirX * dt * speed;
            monster.position.y += dirY * dt * speed;
        })
    }

    public CancelAbility(): void {
        this.onDisable();
    }

    public EndAbility(): void {
        this.onDisable();
    }

    onDisable() {
    }
}

import UnitMonster from "../../../Fighting/Units/UnitMonster"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { UnitType } from "../../../FightUtils"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { GTagLib } from "../../GASGen/GTagLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZCallZombieAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZCallZombieAbilitySpec(this, owner);
    }
}

class ZCallZombieAbilitySpec extends AbilitySpec {

    private remaining = 0;
    private period = 0; // 间隔时间
    private isIntervalCall = false;

    protected AbilityTick(dt: number): void {
        if (this.isIntervalCall) {
            this.remaining -= dt;
            if (this.remaining <= 0) {
                this.remaining += this.period;
                this.callZombie(this.Owner.unit as UnitMonster);
            }
        }
    }

    public OnEnableAbility(): void {
        // 前置监听
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        if (triggerGeData.unitParams[0] == 1) {
            this.isIntervalCall = true;
            this.period = triggerGeData.unitParams[2] / 1000;
            this.remaining = this.period;
        }
        triggerGeData.forceTrigger.forEach((trigger, index) => {
            const triggerList = [];
            if (triggerGeData.forceTarget.length > 0) {
                triggerGeData.forceTarget.forEach(target => {
                    triggerList.push(`${trigger}-${target}`);
                });
            } else {
                triggerList.push(trigger);
            }
            if (triggerGeData.unitParams[0] == 0) {
                FightEventMgr.Instance.Listen(triggerList, (key, msgdata: any) => {
                    const player: UnitType = msgdata.self;
                    const zombie: UnitMonster = msgdata.target;
                    if (triggerGeData.forceOptions[index] && !triggerGeData.forceOptions[index].test(msgdata, this)) return;
                    // 高能射线杀死的怪无法分裂
                    if (player && player.asc.HasTag(GTagLib.BuffState_Buff_GNSXSJ) && msgdata.extra?.skillId == 5001) return;
                    this.callZombie(zombie);
                }, this);
            }
        });

        // 后续监听
        triggerGeData.data.forEach(arg => {
            FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (arg.options && !arg.options.test(msgdata, this)) return;
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
            }, this);
        });
    }

    callZombie(zombie: UnitMonster) {
        const monsterID = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        const splitNum = triggerGeData.unitParams[1];
        for (let i = 0; i < splitNum; i++) {
            // const offsetX = (i + 1) * 10 * (i % 2 === 0 ? -1 : 1);
            const monster = MonsterMgr.Instance.createMonster(monsterID, zombie.waveId);
            monster.position = zombie.position;
            monster.backLength = 100;
            monster.backVelocity = { x: (i % 2 === 0 ? -1 : 1) * 100, y: 0 };
        }
    }

    public ActivateAbility(): void {
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}
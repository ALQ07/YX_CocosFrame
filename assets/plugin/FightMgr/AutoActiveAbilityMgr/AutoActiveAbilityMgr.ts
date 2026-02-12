import CooldownTimer from "../../GAS/Runtime/Effects/CooldownTimer";
import { FightPlayerMgr } from "../FightPlayerMgr/FightPlayerMgr";

export class AutoActiveAbilityMgr {
    private static _instance: AutoActiveAbilityMgr;

    public static get Instance(): AutoActiveAbilityMgr {
        if (!this._instance) {
            this._instance = new AutoActiveAbilityMgr();
        }
        return this._instance;
    }

    update(dt: number) {
        const asc1 = FightPlayerMgr.Instance.player1?.asc;
        if (asc1) {
            const timers: { [key: string]: CooldownTimer } = {};
            const abilitySpecs = asc1.AbilityContainer.AbilitySpecs();
            for (const abilitySpec of abilitySpecs.values()) {
                if (!abilitySpec.Ability.Cooldown) continue;
                if (!timers[abilitySpec.Ability.Cooldown.GameplayEffectName]) {
                    timers[abilitySpec.Ability.Cooldown.GameplayEffectName] = asc1.CheckCooldownFromTags(abilitySpec.Ability.Cooldown.TagContainer.GrantedTags);
                }
                if (timers[abilitySpec.Ability.Cooldown.GameplayEffectName].TimeRemaining <= 0) {
                    asc1.TryActivateAbility(abilitySpec.Ability.Name);
                }
            }
        }
        const asc2 = FightPlayerMgr.Instance.player2?.asc;
        if (asc2) {
            const timers: { [key: string]: CooldownTimer } = {};
            const abilitySpecs = asc2.AbilityContainer.AbilitySpecs();
            for (const abilitySpec of abilitySpecs.values()) {
                if (!abilitySpec.Ability.Cooldown) continue;
                if (!timers[abilitySpec.Ability.Cooldown.GameplayEffectName]) {
                    timers[abilitySpec.Ability.Cooldown.GameplayEffectName] = asc2.CheckCooldownFromTags(abilitySpec.Ability.Cooldown.TagContainer.GrantedTags);
                }
                if (timers[abilitySpec.Ability.Cooldown.GameplayEffectName].TimeRemaining <= 0) {
                    asc2.TryActivateAbility(abilitySpec.Ability.Name);
                }
            }
        }
    }
}
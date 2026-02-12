import { Random } from "../../Fighting/Math";
import { GAttrLib } from "../GASGen/GAttrLib";
import GameplayCueInstant, { GameplayCueInstantSpec } from "../Runtime/Cue/Base/GameplayCueInstant";
import GameplayCueParameters from "../Runtime/Cue/Base/GameplayCueParameters";

export class ShotTimePretreated extends GameplayCueInstant {
    public boomEffectPrefab: any;
    public CreateSpec(this: GameplayCueInstant, parameters: GameplayCueParameters): GameplayCueInstantSpec {
        return new ShotTimePretreatedSpec(this, parameters);
    }
}

class ShotTimePretreatedSpec extends GameplayCueInstantSpec {
    constructor(cue: GameplayCueInstant, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }
    public Trigger(): void {
        const ge = this.Parameters.sourceGameplayEffectSpec;
        const target = ge.Source; //玩家
        const old_durantion = target.GetAttributeCurrentValue(GAttrLib.GunChangeAmmunitionTime) ? target.GetAttributeCurrentValue(GAttrLib.GunChangeAmmunitionTime) / 1000 : ge.Duration;
        const new_durantion = Math.max(0, old_durantion * (1 - target.GetAttributeCurrentValue(GAttrLib.GunChangeAmmunitionTime_addp)));
        ge.SetDuration(new_durantion);
        ge.SetPeriod(new_durantion);
        console.log(`修改装弹时间${old_durantion}->${new_durantion}`);
    }
}
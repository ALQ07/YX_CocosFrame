import Fighting from "../../Fighting/Fighting";
import { Random } from "../../Fighting/Math";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import { FightPlayerMgr } from "../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import GameplayCueInstant, { GameplayCueInstantSpec } from "../Runtime/Cue/Base/GameplayCueInstant";
import GameplayCueParameters from "../Runtime/Cue/Base/GameplayCueParameters";

export class DefuffTimePretreated extends GameplayCueInstant {
    public boomEffectPrefab: any;
    public CreateSpec(this: GameplayCueInstant, parameters: GameplayCueParameters): GameplayCueInstantSpec {
        return new DefuffTimePretreatedSpec(this, parameters);
    }
}

class DefuffTimePretreatedSpec extends GameplayCueInstantSpec {
    constructor(cue: GameplayCueInstant, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }
    public Trigger(): void {
        const ge = this.Parameters.sourceGameplayEffectSpec;
        let target = ge.Source; //玩家
        if (target.unit instanceof UnitMonster) {
            target = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);
        }
        const args = this.cue.CustomParams.map(one => parseInt(one));
        const valueAdd = args[1] ? target.GetAttributeCurrentValue(args[1]) / 1000 : 0;
        const partAdd = args[2] ? target.GetAttributeCurrentValue(args[2]) : 0;
        let partOdd = args[3] ? this.Owner.GetAttributeCurrentValue(args[3]) : 0;
        if (args[4]) {
            partOdd = Random.getUniformInt(0, 100) <= args[4] / 100 ? partOdd : 0;
        }
        let generalAdd = args[5] ? target.GetAttributeCurrentValue(args[5]) : 0;
        const old_durantion = args[0] ? target.GetAttributeCurrentValue(args[0]) / 1000 : ge.Duration;
        const new_durantion = Math.max(0, (old_durantion + valueAdd) * (1 + partAdd - partOdd) * (1 + generalAdd));
        ge.SetDuration(new_durantion);
        console.log(`修改Buff持续时间${old_durantion}->${new_durantion}`);
    }
}
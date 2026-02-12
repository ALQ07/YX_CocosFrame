import FightConfig from "../../../Fighting/FightConfig"
import Fighting from "../../../Fighting/Fighting"
import UnitFactory from "../../../Fighting/UnitFactory"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getSpeed, rotatePointAround, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { GTagLib } from "../../GASGen/GTagLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class GunShootAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new GunShootAbilitySpec(this, owner);
    }
}

class GunShootAbilitySpec extends AbilitySpec {
    private singleTime: number = 0.133;
    private repeatTimer: number = 0;
    private repeatTimes: number = 0;
    protected AbilityTick(dt: number): void {
        this.shoot(dt);
    }

    private reSetCooldownTime = () => {
        this.Ability.CooldownTime = 1 / (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.GunFireRate)) * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp));
    }

    // 发射子弹
    shoot(dt: number) {
        if (!FightConfig.isShoot) return
        const unitId = this.Ability.CumsomParams[0][0];
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: 1, asc: this.Owner });
        if (monsters.length === 0) return;
        if (this.repeatTimes === 0) {
            Fighting.Instance.fightUI?.playUnitAnimate(this.Owner.unit, 'Attack');
        }
        if (!this.Ability.CumsomParams[0][3]) {
            if (this.repeatTimes === 0) {
                if (!this.Owner.HasTag(GTagLib.BuffState_Buff_WuXianHuoLi)) {
                    this.DoCost();
                }
                this.DoCooldown();
            }
        }
        const repeatShootCount = this.Owner.GetAttributeCurrentValue(GAttrLib.GunRepeatCount);
        if (this.repeatTimer <= 0 && this.repeatTimes < repeatShootCount) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            this.repeatTimes++;
            const ballisticCount = this.Owner.GetAttributeCurrentValue(GAttrLib.GunShootCount);
            // const playerAngel = getAngle(this.Owner.unit.position, monsters[0].position);
            // this.Owner.unit.rotation = playerAngel;
            for (let j = 0; j < ballisticCount; j++) {
                const offset = (j % 2 === 0 ? -1 : 1) * Math.ceil(j / 2) * 60;
                const pos = { x: monsters[0].position.x + offset, y: monsters[0].position.y };
                const angle = getAngle(this.Owner.unit.position, pos);
                let position = { x: this.Owner.unit.position.x + FightConfig.shootPos.x, y: this.Owner.unit.position.y + FightConfig.shootPos.y };
                position = rotatePointAround(this.Owner.unit.position, position, angle * (Math.PI / 180));
                const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                const unitInfo = UnitLists[unitId];
                const velocity = getSpeed(angle);
                const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
                const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                const params: UnitParams = {
                    id: unitId,
                    name: unitInfo.desc,
                    position,
                    velocity,
                    speed,
                    size,
                    scale,
                    rotation: angle,
                    penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + this.Owner.GetAttributeCurrentValue(GAttrLib.GunPenetration),
                    reboundCount: this.Owner.GetAttributeCurrentValue(GAttrLib.ReBound) + this.Owner.GetAttributeCurrentValue(GAttrLib.GunReBoundCount),
                }
                const bullet = UnitFactory.createBullet(this.Owner, params);
            }
        } else {
            this.repeatTimer -= dt;
        }
        if (this.repeatTimes === repeatShootCount) {
            if (this.Ability.CumsomParams[0][3]) {
                if (!this.Owner.HasTag(GTagLib.BuffState_Buff_WuXianHuoLi)) {
                    this.DoCost();
                }
                this.DoCooldown();
            }
            this.TryCancelAbility();
            this.repeatTimes = 0;
            this.repeatTimer = 0;
        }
    }

    public OnEnableAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.GunFireRate).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
        // 后续监听
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        triggerGeData.data.forEach(arg => {
            FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (arg.options && !arg.options.test(msgdata, this)) return;
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
            }, this);
        });
    }
    public ActivateAbility(): void {
        this.reSetCooldownTime();
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.GunFireRate).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    }
}
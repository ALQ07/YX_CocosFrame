import Fighting from "../../../Fighting/Fighting"
import UnitBase from "../../../Fighting/UnitBase"
import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZDJGNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZDJGNormalAbilitySpec(this, owner);
    }
}

class ZDJGNormalAbilitySpec extends AbilitySpec {
    private changeTime = 0.1;    // 变化时间
    private shootEnd: boolean = false;
    private count: number = 0;
    private stayTime = 0;
    private maxStayTime = 0;
    private isUsed: boolean = false;

    protected AbilityTick(dt: number): void {
        this.shoot();
        if (this.stayTime > 0) {
            this.stayTime = Math.max(0, this.stayTime - dt);
            const unitId = this.Ability.CumsomParams[0][0];
            const unitInfo = UnitLists[unitId];
            Fighting.Instance.skillStayProgress[unitInfo.skillId] = this.stayTime / this.maxStayTime;
        }
    }

    private reSetCooldownTime = () => {
        this.Ability.CooldownTime = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_CD_addp));
    }

    skillUse() {
        this.isUsed = true;
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
    }

    // 发射制导激光
    shoot() {
        if (this.shootEnd) return;
        const ballisticCount = 1;
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: ballisticCount, asc: this.Owner });
        if (monsters.length === 0) return;
        if (!this.isUsed) {
            this.skillUse();
        }
        for (let i = 0; i < ballisticCount; i++) {
            this.count++;
            const monster = monsters[i];
            const monsterPos = { x: monster.position.x, y: monster.position.y };
            const core = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id);
            const position = core.position;
            const angle = getAngle(position, monsterPos);
            const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
            const unitInfo = UnitLists[unitId];
            const velocity = getSpeed(angle);
            const speed = unitInfo.moveParams[0];
            const height = getDistance(position, monsterPos) + 10;
            const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] * height };
            const params: UnitParams = {
                id: unitId,
                name: unitInfo.desc,
                position,
                velocity,
                speed,
                size,
                scale,
                rotation: angle,
                target: monster,
                targetPos: monsterPos,
                penetrateCount: Number.MAX_SAFE_INTEGER,
                reboundCount: Number.MAX_SAFE_INTEGER,
            }
            const period = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_DamageInterval) / 1000;
            const duration = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_OngoingCD) / 1000;
            this.maxStayTime = duration;
            this.stayTime = duration;
            const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0, period2: triggerGeData.unitParams[1] / 1000, delate2: 0 });
            this.addFocuse(bullet);
        }
        this.shootEnd = true;
        if (!this.Ability.CumsomParams[0][3]) {
            this.DoCost();
            this.DoCooldown();
            this.TryCancelAbility();
            this.shootEnd = false;
            this.count = 0;
            this.isUsed = false;
        }
    }

    // 制导能力
    private addFocuse(bullet: UnitBase): void {
        bullet.moveComponent.addMoveCallBack((dt: number) => {
            const unitId = this.Ability.CumsomParams[0][0];
            let height = 2000;
            let angel = 0;
            if (!bullet.target || (bullet.target && !bullet.target.active)) {
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: 1, asc: this.Owner, skipRange: true });
                if (monsters.length > 0) {
                    bullet.target = monsters[0];
                } else {
                    bullet.target = null;
                }
            }
            if (bullet.target) {
                height = getDistance(bullet.position, bullet.target.position) + 10;
                angel = getAngle(bullet.position, bullet.target.position);
                bullet.targetPos = { ...bullet.target.position };
            }
            if (angel > bullet.rotation) {
                const speed = (angel - bullet.rotation) / this.changeTime;
                bullet.rotation = Math.min(bullet.rotation + speed * dt, angel);
            }
            if (angel < bullet.rotation) {
                const speed = (angel - bullet.rotation) / this.changeTime;
                bullet.rotation = Math.max(bullet.rotation + speed * dt, angel);
            }
            if (height > bullet.size.height) {
                const speed = (height - bullet.size.height) / this.changeTime;
                bullet.size = {
                    width: bullet.size.width,
                    height: Math.min(bullet.size.height + speed * dt, height)
                }
            }
            if (height < bullet.size.height) {
                const speed = (height - bullet.size.height) / this.changeTime;
                bullet.size = {
                    width: bullet.size.width,
                    height: Math.max(bullet.size.height + speed * dt, height)
                }
            }
        });
    }

    public OnEnableAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.ZDJG_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD}-${unitId}`], (key, msgdata: any) => {
            const self: UnitBullet = msgdata.self;
            const target: UnitType = msgdata.target;
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (monster === self.target) {
                    if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                        // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_MAIM}-${self.id}`, {
                        //     self: self,
                        //     target: monster,
                        // });
                        self.hitTarget(FightEventList.TRIGGER_MAIM, monster);
                    }
                }
                if (getDistance(self.targetPos, monster.position) <= triggerGeData.unitParams[0]) {
                    // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_SPUTTERING}-${self.id}`, {
                    //     self: self,
                    //     target: monster,
                    // });
                    self.hitTarget(FightEventList.TRIGGER_SPUTTERING, monster);
                } else {
                    if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                        self.colliderComponent.onTriggerEnter(monster);
                    }
                }
            }, this);
        });

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD2}-${unitId}`], (key, msgdata: any) => {
            const self: UnitBullet = msgdata.self;
            const target: UnitType = msgdata.target;
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (monster === self.target) {
                    if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                        // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_SPECIAL}-${self.id}`, { self, target: monster });
                        self.hitTarget(FightEventList.TRIGGER_SPECIAL, monster);
                    }
                }
            }, this);
        });

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_TIMEOUT}-${unitId}`], (key, msgdata: any) => {
            this.count--;
            if (this.count === 0 && this.Ability.CumsomParams[0][3]) {
                this.DoCost();
                this.DoCooldown();
                this.TryCancelAbility();
                this.shootEnd = false;
                this.isUsed = false;
            }
        }, this);
    }
    public ActivateAbility(): void {
        this.reSetCooldownTime();
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.ZDJG_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    }
}
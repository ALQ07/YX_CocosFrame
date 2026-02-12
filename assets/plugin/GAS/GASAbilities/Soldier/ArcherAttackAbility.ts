import FightConfig from "../../../Fighting/FightConfig";
import Fighting from "../../../Fighting/Fighting";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitSoldier from "../../../Fighting/Units/UnitSoldier";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class ArcherAttackAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ArcherAttackAbilitySpec(this, owner);
    }
}

enum SoldierType {
    Swordman = 1010001, // 剑士
    Archer = 1010002,   // 弓箭手
    Priest = 1010003,   // 牧师
    Master = 1010004   // 法师
}

class ArcherAttackAbilitySpec extends AbilitySpec {
    private repeatTimer: number = 0;
    private bulletDelayTimer: number = 0;
    private isBulletGenerated: boolean = false;

    protected AbilityTick(dt: number): void {
        this.attack(dt);
    }

    public ActivateAbility(): void {
    }

    attack(dt: number) {
        let spineDelay = 0.4;
        const playerAsc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);
        this.repeatTimer += dt;
        const unit = this.Owner.unit as UnitSoldier;
        const attackSpeed = 1 / ((this.Owner.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000) * (1 + this.Owner.GetAttributeCurrentValue(unit.id == SoldierType.Archer ? GAttrLib.GongJianShou_ATKSpeed : GAttrLib.FaShi_ATKSpeed)));
        const attackSpeedMultiplier = 1 + playerAsc.GetAttributeCurrentValue(unit.id == SoldierType.Archer ? GAttrLib.GongJianShou_ATKSpeed : GAttrLib.FaShi_ATKSpeed);
        spineDelay = Math.min(attackSpeed, spineDelay / attackSpeedMultiplier);
        const monster = MonsterMgr.Instance.getSoldierTarget(unit);
        if (this.repeatTimer >= attackSpeed && monster && !unit.moving) {
            this.repeatTimer = 0;
            Fighting.Instance.fightUI?.playUnitAnimate(unit, 'Attack');
            this.bulletDelayTimer = 0;
            this.isBulletGenerated = false;
        }

        if (this.bulletDelayTimer <= spineDelay && !this.isBulletGenerated && monster) {
            this.bulletDelayTimer += dt;
            if (this.bulletDelayTimer >= spineDelay) {
                this.isBulletGenerated = true;
                switch (unit.id) {
                    case SoldierType.Archer:
                    case SoldierType.Master:
                        const unitId = this.Ability.CumsomParams[0][0];
                        const unitInfo = UnitLists[unitId];
                        const pos = { x: monster.position.x, y: monster.position.y };
                        let position = { x: this.Owner.unit.position.x, y: unit.teamPos + unitInfo.colliderParams[1] };
                        const angle = getAngle(position, pos);
                        const scale = 1;
                        const velocity = getSpeed(angle);
                        const speed = unitInfo.moveParams[0];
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
                            penetrateCount: 0,
                            reboundCount: Number.MAX_SAFE_INTEGER,
                        };
                        const bullet = UnitFactory.createBullet(this.Owner, params);
                        break;

                    case SoldierType.Priest:
                        break;

                    case SoldierType.Swordman:
                        break;

                    default:
                        break;
                }
            }
        }
    }

    public OnEnableAbility(): void {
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

    public CancelAbility(): void {
        this.onDisable();
    }

    public EndAbility(): void {
        this.onDisable();
    }

    onDisable() {
    }
}
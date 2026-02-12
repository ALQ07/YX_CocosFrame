import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
import { FireLineMgr } from "../../FightMgr/FireLineMgr/FireLineMgr";
import { UnitType } from "../../FightUtils";
import { UnitLists } from "../../GAS/GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { MonsterList } from "../../GAS/GASGen/GMonsterLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import FightConfig from "../FightConfig";
import Fighting from "../Fighting";
import { Trigfill } from "../Math";
import UnitComponent from "../UnitComponent";

export default class MoveComponent extends UnitComponent {
    // private _timer: number = 0;
    private _reboundCount = 0;
    private _returnCount = 0;
    private _backLength: number = 0;
    private _reboundLength: number = 0;

    constructor(unit: UnitType) {
        super(unit);
    }

    get reboundCount(): number {
        return this._reboundCount;
    }

    public initBullet(unitId: number, limits?: { minX?: number, maxX?: number, minY?: number, maxY?: number }) {
        const info = UnitLists[unitId];
        this.addUpdate((dt: number) => {
            let x: number, y: number;
            // this._timer += dt;
            // if (info.moveParams[1] && this._timer >= info.moveParams[1]) {
            //     // 随机速度方向
            //     const angle = Random.getUniformInt(0, 360) / 180 * Math.PI;
            //     this.unit.velocity = {
            //         x: Trigfill.sin(angle),
            //         y: Trigfill.cos(angle)
            //     }
            // }
            const velocity = this.unit.getVelocity();

            if (info.lockType) {
                // 小兵推进位移
                let dtLen = dt * FightConfig.soliderSpeed * Fighting.Instance.bgMove;
                x = this.unit.position.x;
                y = Math.min(limits?.maxY ?? Number.MAX_SAFE_INTEGER, Math.max(limits?.minY ?? Number.MIN_SAFE_INTEGER, this.unit.position.y + dtLen));
                this.unit.position = { x, y };
            }

            x = Math.min(limits?.maxX ?? Number.MAX_SAFE_INTEGER, Math.max(limits?.minX ?? Number.MIN_SAFE_INTEGER, this.unit.position.x + velocity.x * dt));
            y = Math.min(limits?.maxY ?? Number.MAX_SAFE_INTEGER, Math.max(limits?.minY ?? Number.MIN_SAFE_INTEGER, this.unit.position.y + velocity.y * dt));
            this.unit.position = { x, y };

            if (this.unit.reboundCount !== Number.MAX_SAFE_INTEGER || this.unit.returnCount !== Number.MAX_SAFE_INTEGER) {
                // 反弹
                if (this.unit.reboundCount !== Number.MAX_SAFE_INTEGER) {
                    if (this.unit.velocity.x > 0 && this.unit.position.x > FightConfig.Right) {
                        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_REBOUND}-${this.unit.id}`, { self: this.unit, target: null });
                        this._reboundCount += 1;
                        if (this._reboundCount <= this.unit.reboundCount) {
                            this.unit.position = { x: FightConfig.width / 2, y: this.unit.position.y };
                            this.unit.velocity = { x: -this.unit.velocity.x, y: this.unit.velocity.y };
                            this.unit.rotation = -this.unit.rotation;
                        }
                    }
                    if (this.unit.velocity.x < 0 && this.unit.position.x < FightConfig.Left) {
                        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_REBOUND}-${this.unit.id}`, { self: this.unit, target: null });
                        this._reboundCount += 1;
                        if (this._reboundCount <= this.unit.reboundCount) {
                            this.unit.position = { x: -FightConfig.width / 2, y: this.unit.position.y };
                            this.unit.velocity = { x: -this.unit.velocity.x, y: this.unit.velocity.y };
                            this.unit.rotation = -this.unit.rotation;
                        }
                    }
                    if (this.unit.velocity.y > 0 && this.unit.position.y > FightConfig.Top) {
                        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_REBOUND}-${this.unit.id}`, { self: this.unit, target: null });
                        this._reboundCount += 1;
                        if (this._reboundCount <= this.unit.reboundCount) {
                            this.unit.position = { x: this.unit.position.x, y: FightConfig.height / 2 };
                            this.unit.velocity = { x: this.unit.velocity.x, y: -this.unit.velocity.y };
                            this.unit.rotation = 180 - this.unit.rotation;
                        }
                    }
                    if (this.unit.velocity.y < 0 && this.unit.position.y < FightConfig.Bottom) {
                        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_REBOUND}-${this.unit.id}`, { self: this.unit, target: null });
                        this._reboundCount += 1;
                        if (this._reboundCount <= this.unit.reboundCount) {
                            this.unit.position = { x: this.unit.position.x, y: -FightConfig.height / 2 + 200 };
                            this.unit.velocity = { x: this.unit.velocity.x, y: -this.unit.velocity.y };
                            this.unit.rotation = 180 - this.unit.rotation;
                        }
                    }
                }

                // 原路返回
                if (this.unit.returnCount !== Number.MAX_SAFE_INTEGER) {
                    if (this.unit.velocity.x > 0 && this.unit.position.x > FightConfig.Right
                        || this.unit.velocity.x < 0 && this.unit.position.x < FightConfig.Left
                        || this.unit.velocity.y > 0 && this.unit.position.y > FightConfig.Top
                        || this.unit.velocity.y < 0 && this.unit.position.y < FightConfig.Bottom
                    ) {
                        this._returnCount += 1;
                        if (this._returnCount <= this.unit.returnCount) {
                            this.unit.position = {
                                x: this.unit.position.x - this.unit.size.height * Trigfill.sin(Math.PI / 180 * this.unit.rotation),
                                y: this.unit.position.y + this.unit.size.height * Trigfill.cos(Math.PI / 180 * this.unit.rotation),
                            }
                            this.unit.velocity = { x: -this.unit.velocity.x, y: -this.unit.velocity.y };
                            this.unit.rotation = (this.unit.rotation + 180) % 360;
                        }
                    }
                }

                if (this._reboundCount > this.unit.reboundCount && this._returnCount > this.unit.returnCount) {
                    this.unit.destory();
                }
            }

            // 超出屏幕销毁
            if ((velocity.x < 0 && this.unit.position.x < (-FightConfig.width / 2 - 400))
                || (velocity.x > 0 && this.unit.position.x > (FightConfig.width / 2 + 400))
                || (velocity.y < 0 && this.unit.position.y < (-FightConfig.height / 2 - 400))
                || (velocity.y > 0 && this.unit.position.y > (FightConfig.height / 2 + 400))) {
                this.unit.destory();
            }
        });
    }

    public initMonster(monsterId: number) {
        const info = MonsterList[monsterId];
        this.addUpdate((dt: number) => {
            // this._timer += dt;
            // if (info.moveParams[1] && this._timer >= info.moveParams[1]) {
            //     // 随机速度方向
            //     const angle = Random.getUniformInt(0, 360) / 180 * Math.PI;
            //     this.unit.velocity = {
            //         x: Trigfill.sin(angle),
            //         y: Trigfill.cos(angle)
            //     }
            // }
            const limits = {
                minX: FightConfig.Left + this.unit.size.width / 2,
                maxX: FightConfig.Right - this.unit.size.width / 2,
                minY: (FireLineMgr.Instance.state && this.unit.position.y >= FireLineMgr.Instance.fireLinePos ? FireLineMgr.Instance.fireLinePos : FightConfig.Bottom) + this.unit.asc.GetAttributeCurrentValue(GAttrLib.AttackRange),
                maxY: FightConfig.Top,
            }
            const dtx = this.unit.backVelocity.x * dt;
            const dty = this.unit.backVelocity.y * dt;
            let x = Math.min(limits.maxX, Math.max(limits.minX, this.unit.position.x + dtx));
            let y = Math.min(limits.maxY, Math.max(limits.minY, this.unit.position.y + dty));
            this.unit.position = { x, y };
            this.unit.rotation += this.unit.angularVelocity * dt;
            if (this.unit.backLength < 0) {
                this._backLength -= Math.sqrt(dtx * dtx + dty * dty);
                if (this._backLength <= this.unit.backLength) {
                    this._backLength = 0;
                    this.unit.backVelocity = { x: 0, y: 0 };
                }
            }
            if (this.unit.backLength > 0) {
                this._backLength += Math.sqrt(dtx * dtx + dty * dty);
                if (this._backLength >= this.unit.backLength) {
                    this._backLength = 0;
                    this.unit.backVelocity = { x: 0, y: 0 };
                }
            }
            const velocity = this.unit.getVelocity();

            // 小兵推进位移
            let dtLen = dt * FightConfig.soliderSpeed * Fighting.Instance.bgMove;
            y = Math.min(limits.maxY, Math.max(limits.minY, this.unit.position.y + dtLen));
            this.unit.position = { x, y };

            if (this.canMove()) {
                x = Math.min(limits.maxX, Math.max(limits.minX, this.unit.position.x + velocity.x * dt));
                y = Math.min(limits.maxY, Math.max(limits.minY, this.unit.position.y + velocity.y * dt));
                this.unit.position = { x, y };
            }

            // 左右边缘反弹
            if (info.moveType == 0 && velocity.x !== 0) {
                if (this.unit.velocity.x > 0 && this.unit.position.x >= limits.maxX) {
                    this._reboundLength = 0;
                    this.unit.position = { x: FightConfig.width / 2, y: this.unit.position.y };
                    this.unit.velocity = { x: -this.unit.velocity.x, y: this.unit.velocity.y };
                    this.unit.rotation = -this.unit.rotation;
                }
                if (this.unit.velocity.x < 0 && this.unit.position.x <= limits.minX) {
                    this._reboundLength = 0;
                    this.unit.position = { x: -FightConfig.width / 2, y: this.unit.position.y };
                    this.unit.velocity = { x: -this.unit.velocity.x, y: this.unit.velocity.y };
                    this.unit.rotation = -this.unit.rotation;
                }
            }
            // 横向移动阈值折返
            if (info.moveType == 0 && info.moveParams[2]) {
                this._reboundLength += dt * velocity.x;
                if (this.unit.velocity.x > 0 && this._reboundLength >= info.moveParams[2]) {
                    this._reboundLength = 0;
                    this.unit.velocity = { x: -this.unit.velocity.x, y: this.unit.velocity.y };
                }
                if (this.unit.velocity.x < 0 && this._reboundLength <= -info.moveParams[2]) {
                    this._reboundLength = 0;
                    this.unit.velocity = { x: -this.unit.velocity.x, y: this.unit.velocity.y };
                }
            }
        });
    }

    private canMove(): boolean {
        if (!this.unit.asc) return true;
        return !this.unit.asc.GameplayTagAggregator.HasAnyTags([
            GTagLib.BuffState_DeBuff_Bingdong,
            GTagLib.BuffState_DeBuff_Mabi,
            GTagLib.BuffState_DeBuff_JinGu,
            GTagLib.BuffState_DeBuff_XuanYun,
            GTagLib.BuffState_DeBuff_ShenDuDongJie,
        ])
    }

    public addMoveCallBack(CB: (dt: number) => void) {
        this.addUpdate(CB);
    }
}
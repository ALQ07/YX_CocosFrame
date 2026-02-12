import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
import { UnitType } from "../../FightUtils";
import UnitComponent from "../UnitComponent";


export default class TimerComponent extends UnitComponent {
    private duration: number;
    private period: number;
    private remaining: number;
    private period2: number;
    private remaining2: number;
    constructor(unit: UnitType, timerParams: { duration: number, period: number, delate: number, period2?: number, delate2?: number }) {
        super(unit);
        this.duration = timerParams.duration;
        this.period = timerParams.period;
        this.remaining = timerParams.delate;
        this.period2 = timerParams.period2 !== undefined ? timerParams.period2 : Number.MAX_SAFE_INTEGER;
        this.remaining2 = timerParams.delate2 !== undefined ? timerParams.delate2 : Number.MAX_SAFE_INTEGER;
    }

    update(dt: number) {
        this.duration -= dt;
        this.remaining -= dt;
        if (this.remaining <= 0) {
            this.remaining += this.period;
            FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_PERIOD}-${this.unit.id}`, {
                self: this.unit,
                target: null
            });
        }
        this.remaining2 -= dt;
        if (this.remaining2 <= 0) {
            this.remaining2 += this.period2;
            FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_PERIOD2}-${this.unit.id}`, {
                self: this.unit,
                target: null
            });
        }
        if (this.duration <= 0) {
            FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_TIMEOUT}-${this.unit.id}`, {
                self: this.unit,
                target: null
            });
            this.unit.destory();
        }
    }
}

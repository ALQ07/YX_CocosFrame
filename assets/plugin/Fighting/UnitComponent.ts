import { UnitType } from "../FightUtils";

export default class UnitComponent {
    protected unit: UnitType;
    private _update: ((dt: number) => void)[] = [];

    constructor(unit: UnitType) {
        this.unit = unit;
    }

    public update(dt: number) {
        for (const update of this._update) {
            update(dt);
        }
    }

    protected addUpdate(cb: (dt: number) => void) {
        if (this._update.indexOf(cb) == -1) {
            this._update.push(cb);
        }
    }

    protected removeUpdate(cb: (dt: number) => void) {
        let index = this._update.indexOf(cb);
        if (index != -1) {
            this._update.splice(index, 1);
        }
    }
}

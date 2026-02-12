import { BoxType, UnitParams } from "../../FightUtils";
import UnitBase from "../UnitBase";

export default class UnitPlayer extends UnitBase {
    protected _boxType: BoxType = BoxType.Rectangle;

    constructor(params: UnitParams) {
        super(params);
        this._originScale = 1;
    }
}
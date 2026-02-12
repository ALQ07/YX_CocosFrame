import { UnitType } from "../../FightUtils";
import Fighting from "../Fighting";
import UnitComponent from "../UnitComponent";


export default class RenderComponent extends UnitComponent {
  private _node: any;
  constructor(unit: UnitType) {
    super(unit);
  }

  public get node() {
    return this._node;
  }

  public set node(node: any) {
    this._node = node;
  }

  init() {
    Fighting.Instance.fightUI?.bindNode(this.unit);
  }

  update(dt: number) {
    Fighting.Instance.fightUI?.updateUnitPosition(this.unit);
    Fighting.Instance.fightUI?.updateUnitRotation(this.unit);
    Fighting.Instance.fightUI?.updateUnitSize(this.unit);
    Fighting.Instance.fightUI?.updateUnitScale(this.unit);
  }
}

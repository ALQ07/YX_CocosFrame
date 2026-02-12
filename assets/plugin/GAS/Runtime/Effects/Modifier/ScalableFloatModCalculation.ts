// ScalableFloatModCalculation.ts

import GameplayEffectSpec from "../GameplayEffectSpec";
import ModifierMagnitudeCalculation from "./ModifierMagnitudeCalculation";

/**
 * 可缩放浮点数计算
 */
// export class ScalableFloatModCalculation extends ModifierMagnitudeCalculation {
//     private static readonly desc: string = "计算公式：ModifierMagnitude * k + b";
//     private static readonly detail: string =
//         "ScalableFloatModCalculation：可缩放浮点数计算\n该类型是根据Magnitude计算Modifier模值的，计算公式为：ModifierMagnitude * k + b 实际上就是一个线性函数，k和b为可编辑参数，可以在编辑器中设置。";

//     private k: number = 1.0; // 系数(k)
//     private b: number = 0.0; // 常量(b)

//     constructor() {
//         super();
//     }

//     public override calculateMagnitude(spec: GameplayEffectSpec, input: number): number {
//         return input * this.k + this.b;
//     }
// }

// export default ScalableFloatModCalculation;
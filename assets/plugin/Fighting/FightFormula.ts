import GameplayEffectSpec from "../GAS/Runtime/Effects/GameplayEffectSpec";
import { CalculateResult, FormulaInfo } from "../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";
import { BaseFormula } from "./FightFormulas/BaseFormula";
import { GunDamageFormula } from "./FightFormulas/GunDamageFormula";
import { SkillCoolFormula } from "./FightFormulas/SkillCoolFormula";
import { SoldierDamageFormula } from "./FightFormulas/SoldierDamageFormula";
import { WallHpDecreaseFormula } from "./FightFormulas/WallHpDecreaseFormula";
import { ZombieDamageFormula } from "./FightFormulas/ZombieDamageFormula";

export enum FormulaNames {
    PlayerDamageFormula = 3, // 枪械/技能伤害公式
    SkillCD = 4, // 技能冷却计算公式
    SoldierDamage = 5, // 士兵伤害计算公式
    ZombieDamageFormula = 6, // 僵尸伤害计算公式
    WallHpDecrease = 7, // 防线自动扣血公式
}

export class FightFormula {
    private static _instance: FightFormula;
    private formulas: Map<number, BaseFormula>;

    private constructor() {
        this.formulas = new Map<number, BaseFormula>();
        this.registerFormula(FormulaNames.PlayerDamageFormula, new GunDamageFormula());
        this.registerFormula(FormulaNames.SkillCD, new SkillCoolFormula());
        this.registerFormula(FormulaNames.SoldierDamage, new SoldierDamageFormula());
        this.registerFormula(FormulaNames.ZombieDamageFormula, new ZombieDamageFormula());
        this.registerFormula(FormulaNames.WallHpDecrease, new WallHpDecreaseFormula());
    }

    public static get instance(): FightFormula {
        if (!FightFormula._instance) {
            FightFormula._instance = new FightFormula();
        }
        return FightFormula._instance;
    }

    private registerFormula(name: number, formula: BaseFormula): void {
        this.formulas.set(name, formula);
    }

    public calculate(mmc: FormulaInfo, spec: GameplayEffectSpec): CalculateResult {
        const formula = this.formulas.get(mmc.type);
        if (!formula) {
            throw new Error(`Formula with type ${mmc.type} not found.`);
        }
        formula.initialize(spec)
        return formula.calculate(mmc.arg);
    }

    public listFormulas(): number[] {
        return Array.from(this.formulas.keys());
    }

    public static calculate(mmc: FormulaInfo, spec: GameplayEffectSpec): CalculateResult {
        return FightFormula.instance.calculate(mmc, spec);
    }

    public static listFormulas(): number[] {
        return FightFormula.instance.listFormulas();
    }
}
const xlsx = require('node-xlsx');
const fs = require('fs');
const path = require('path');

// 使用绝对路径读取 Excel 文件
const filePath = path.resolve(__dirname, '../../tempsvn/pub/data/GAS-战斗表结构定义.xlsx');
const workbook = xlsx.parse(filePath);

// 使用指定的表名来获取工作表
const sheetName = "GE-效果表";
const worksheet = workbook.find(sheet => sheet.name === sheetName);

if (!worksheet) {
    console.error(`未找到名为 '${sheetName}' 的工作表，请检查表名是否正确。`);
    process.exit(1);
}

// 读取数据并处理
const data = worksheet.data.slice(5).map(row => {
    return {
        id: processField(row[0], 'int'),
        name: processField(row[1], 'string'),
        description: processField(row[2], 'string'),
        geProb: row[3] ? row[3].toString().split(':') : 0,
        durationPolicy: processField(row[4], 'int'),
        duration: processField(row[5] ? parseInt(row[5]) / 1000 : '', 'number'),
        period: processField(row[6] ? parseInt(row[6]) / 1000 : '', 'number'),
        periodExecution: processPeriodExecution(row[7]),
        periodImmediately: row[8],
        stackingType: row[9],
        stackingCodeName: row[10],
        limitCount: row[11],
        durationRefreshPolicy: row[12],
        periodResetPolicy: row[13],
        expirationPolicy: row[14],
        denyOverflowApplication: row[15],
        clearStackOnOverflow: row[16],
        overflowEffects: row[17],
        grantedAbilities: processGrantedAbilities(row[18]),
        modifiers: processModifiers(row[19]),
        assetTags: processTags(row[20]),
        grantedTags: processTags(row[21]),
        applicationRequiredTags: processTags(row[22]),
        ongoingRequiredTags: processTags(row[23]),
        removeGameplayEffectsWithTags: processTags(row[24]),
        applicationImmunityTags: processTags(row[25]),
        cueOnExecute: processCues(row[26]),
        cueDurational: processCues(row[27]),
        cueOnAdd: processCues(row[28]),
        cueOnRemove: processCues(row[29]),
        cueOnActivate: processCues(row[30]),
        cueOnDeactivate: processCues(row[31]),
        skillId: row[32] ? row[32] : 0,
    };
}).filter(row => row.id !== undefined && row.id !== null && row.id !== ''); // 过滤掉ID为空的行

// 处理字段的转换（将值转为字符串处理，array_arrayint 需要拆分）
function processField (value, type) {
    if (value === undefined || value === null || value === '') {
        return '';  // 空值返回空字符串
    }
    if (type === 'number') {
        return value;
    }
    if (type === 'int') {
        return String(value);  // 强制转换为字符串
    }
    return String(value);  // 对其他类型也强制转换为字符串
}

// 处理 Modifiers 字段的格式
function processModifiers (modifiers) {
    if (modifiers === undefined || modifiers === null || modifiers === '') {
        return [];  // 对于空字段返回空数组
    }
    modifiers = modifiers.toString();
    return modifiers.split(';').map(modifierGroup => {
        // 处理每个用分号分隔的子数组
        return modifierGroup.split(',').map(modifier => {
            const parts = modifier.split('_').map(Number);  // 拆分并转换为数字
            if (parts.length === 3) {
                return `new GameplayEffectModifier(${parts[0]}, ${parts[1]}, ${parts[2]})`;
            } else if (parts.length === 4) {
                // 如果有第4个参数，则追加第四个参数逻辑
                return `new GameplayEffectModifier(${parts[0]}, ${parts[1]}, ${parts[2]}, GEffectFormulaLib.getFormulaById(${parts[3]}))`;
            }
            return '';  // 如果不符合预期格式，返回空字符串
        });
    }).flat();  // 将二维数组展平为一维数组
}


// 处理数组类型的字段
function processTags (tags) {
    if (tags === undefined || tags === null || tags === '') {
        return []; // 对于空字段返回空数组
    }
    tags = tags.toString();
    if (tags.includes('_')) {
        // 如果包含下划线，则拆分为数组
        return tags.split('_').map(tag => `GTagLib.TagMapById[${tag.trim()}]`);
    }
    // 如果是单个数字，则直接映射
    return [`GTagLib.TagMapById[${tags.trim()}]`];
}

function processCues (Cues) {
    if (Cues === undefined || Cues === null || Cues === '') {
        return []; // 对于空字段返回空数组
    }
    Cues = Cues.toString();
    if (Cues.includes('_')) {
        // 如果包含下划线，则拆分为数组
        return Cues.split('_').map(Cue => `GCueLib.CueList[${Cue.trim()}]()`);
    }
    // 如果是单个数字，则直接映射
    return [`GCueLib.CueList[${Cues.trim()}]()`];
}

function processPeriodExecution (periodExecution) {
    if (!periodExecution) {
        return null; // 对于空字段返回空数组
    }
    // periodExecution = periodExecution.toString()
    // return `GEffectLib.GameplayEffectMap[${periodExecution.trim()}]`
    return periodExecution
}

// 处理 GrantedAbilities 格式
function processGrantedAbilities (grantedAbilities) {
    if (!grantedAbilities || grantedAbilities === '') {
        return null;  // 如果没有值，返回 null
    }

    const abilityIds = grantedAbilities.toString().split(';');
    return abilityIds.map(id => (`{
        AbilityAsset: ${id.trim()},
        AbilityLevel: 1,
        ActivationPolicy: GrantedAbilityActivationPolicy.SyncWithEffect,
        DeactivationPolicy: GrantedAbilityDeactivationPolicy.SyncWithEffect,
        RemovePolicy: GrantedAbilityRemovePolicy.SyncWithEffect
    }`));
}

console.log('读取的数据:', data);

// 生成 TypeScript 代码字符串
let outputCode = [
    '///////////////////////////////////',
    '// This is a generated file.',
    '// Do not modify it.',
    '// Generated By generateGameplayEffect.js',
    '///////////////////////////////////\n',
    `import { GameplayEffectSnapshotPolicy } from "../Runtime/Effects/GameplayEffect";
import GameplayEffectAsset from "../Runtime/Effects/GameplayEffectAsset";
import GameplayEffectStacking from "../Runtime/Effects/GameplayEffectStacking";
import { GrantedAbilityActivationPolicy, GrantedAbilityDeactivationPolicy, GrantedAbilityRemovePolicy } from "../Runtime/Effects/GrantedAbilityFromEffect";
import GameplayEffectModifier from "../Runtime/Effects/Modifier/GameplayEffectModifier";
import { GAttrLib } from "./GAttrLib";
import { GCueLib } from "./GCueLib";
import { GEffectFormulaLib } from "./GFormulaLib";
import { GTagLib } from "./GTagLib";
`
].join('\n');

// 生成 GameplayEffect 类代码
outputCode += `
export class GEffectLib {
`;

// 静态字段部分
data.forEach(row => {
    const assetTags = row.assetTags.length > 0 ? `[${row.assetTags.join(', ')}]` : '[]';
    const grantedTags = row.grantedTags.length > 0 ? `[${row.grantedTags.join(', ')}]` : '[]';
    const applicationRequiredTags = row.applicationRequiredTags.length > 0 ? `[${row.applicationRequiredTags.join(', ')}]` : '[]';
    const ongoingRequiredTags = row.ongoingRequiredTags.length > 0 ? `[${row.ongoingRequiredTags.join(', ')}]` : '[]';
    const removeGameplayEffectsWithTags = row.removeGameplayEffectsWithTags.length > 0 ? `[${row.removeGameplayEffectsWithTags.join(', ')}]` : '[]';
    const applicationImmunityTags = row.applicationImmunityTags.length > 0 ? `[${row.applicationImmunityTags.join(', ')}]` : '[]';
    const cueOnExecute = row.cueOnExecute.length > 0 ? `[${row.cueOnExecute.join(', ')}]` : '[]';
    const cueDurational = row.cueDurational.length > 0 ? `[${row.cueDurational.join(', ')}]` : '[]';
    const cueOnAdd = row.cueOnAdd.length > 0 ? `[${row.cueOnAdd.join(', ')}]` : '[]';
    const cueOnRemove = row.cueOnRemove.length > 0 ? `[${row.cueOnRemove.join(', ')}]` : '[]';
    const cueOnActivate = row.cueOnActivate.length > 0 ? `[${row.cueOnActivate.join(', ')}]` : '[]';
    const cueOnDeactivate = row.cueOnDeactivate.length > 0 ? `[${row.cueOnDeactivate.join(', ')}]` : '[]';

    // 格式化 name，确保没有特殊字符和空格
    let formattedName = row.name.replace(/[^a-zA-Z0-9_]/g, '_');  // 将非字母数字字符替换为下划线

    outputCode += `
    public static ${formattedName} = new GameplayEffectAsset({
        Name: "${row.name}",
        Description: "${row.skillId}|${row.description}",
        GEProb: [${row.geProb}],
        DurationPolicy: ${row.durationPolicy || 'undefined'},
        Duration: ${row.duration || 'undefined'},
        Period: ${row.period || 'undefined'},
        PeriodExecution: ${row.periodExecution},
        PeriodImmediately: ${row.periodImmediately || 0},
        GrantedAbilities: ${row.grantedAbilities ? '[' + row.grantedAbilities + ']' : '[]'},
        Modifiers: [${row.modifiers.join(', ')}],
        AssetTags: ${assetTags},
        GrantedTags: ${grantedTags},
        ApplicationRequiredTags: ${applicationRequiredTags},
        OngoingRequiredTags: ${ongoingRequiredTags},
        RemoveGameplayEffectsWithTags: ${removeGameplayEffectsWithTags},
        ApplicationImmunityTags: ${applicationImmunityTags},
        CueOnExecute: ${cueOnExecute},
        CueDurational: ${cueDurational},
        CueOnAdd: ${cueOnAdd},
        CueOnRemove: ${cueOnRemove},
        CueOnActivate: ${cueOnActivate},
        CueOnDeactivate: ${cueOnDeactivate},
        Stacking: new GameplayEffectStacking(${row.stackingType},${row.stackingCodeName},${row.limitCount},${row.durationRefreshPolicy},${row.periodResetPolicy},${row.expirationPolicy},${row.denyOverflowApplication},${row.clearStackOnOverflow},${row.overflowEffects},),
        Executions: [],
        SpecifiedSnapshotConfigs: [],
        SnapshotPolicy: GameplayEffectSnapshotPolicy.Specified,
    });
    `;
});

// 生成 GameplayEffectMap 字典映射
outputCode += `\n\n    public static GameplayEffectMap: { [id: number]: GameplayEffectAsset } = {\n`;
data.forEach(row => {
    let formattedName = row.name.replace(/[^a-zA-Z0-9_]/g, '_');
    outputCode += `        ${row.id}: GEffectLib.${formattedName},\n`;
});
outputCode += `    };\n`;

// 生成geid 所属技能ID 字典映射
outputCode += `\n\n    public static GEffectIdToSkillId: { [id: number]: number } = {\n`;
data.forEach(row => {
    outputCode += `        ${row.id}: ${row.skillId},\n`;
});
outputCode += `    };\n`;

// 结束类定义
outputCode += `
}
`;

// 使用绝对路径保存生成的 TypeScript 文件
let outPath = path.resolve(__dirname, '../../assets/plugin/GAS/GASGen/GEffectLib.ts');  // 更新文件路径为 GEffectLib.ts
fs.writeFile(outPath, outputCode, (err) => {
    if (err) {
        console.error('写入 TypeScript 文件失败:', err);
        return;
    }
    console.log('TypeScript 代码已成功生成并写入到 ' + outPath);
});


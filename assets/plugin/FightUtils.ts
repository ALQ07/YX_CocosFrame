import { Random, Trigfill } from "./Fighting/Math";
import UnitBullet from "./Fighting/Units/UnitBullet";
import UnitCore from "./Fighting/Units/UnitCore";
import UnitMonster from "./Fighting/Units/UnitMonster";
import UnitPlayer from "./Fighting/Units/UnitPlayer";
import UnitSoldier from "./Fighting/Units/UnitSoldier";

export enum FightState {
    Stop,
    Fighting,
    Paused,
}

export enum FightType {
    Local = 0,
    Online = 1,
}

export enum LevelType {
    Normal = 1,
    Hard = 2,
    Abyss = 3,
    Global = 4,
    GuildBoss = 5,
}

export enum BoxType {
    Circle = 0,
    Rectangle = 1
}

export type UnitType = UnitBullet | UnitMonster | UnitSoldier | UnitPlayer | UnitCore;

export interface UnitParams {
    id: number;
    name: string;
    position: { x: number, y: number },
    size: { width: number, height: number },
    scale: number,
    sizeScale?: { x: number, y: number },
    velocity: { x: number, y: number },
    angularVelocity?: number,
    speed: number,
    rotation: number,
    parentTarget?: UnitMonster,
    groupIndex?: number[];
    target?: UnitMonster,
    targetPos?: { x: number, y: number },
    forceTarget?: UnitMonster,
    penetrateCount?: number,
    reboundCount?: number,
    returnCount?: number,
    waveId?: number,
    wave?: number,
}

export interface PlayerAllAttrs {
    playerAttrs: { [key: number]: number },
    soldierAttrs: { [key: number]: { [key: number]: number } }
}

export interface WaveInfo {
    wave_id: number,
    wave: number,
    time: number,
    enemy_id: number,
    enemy_qty: number,
    enemy_num: number,
    time_lag: number,
    enemy_atk: number,
    enemy_hp: number,
    road: number[]
}

export interface GeInfo {
    skillId: number,
    count: number,
    geIds: number[]
}


// 随机打乱数组
export function shuffleArray<T>(array: T[]): T[] {
    const shuffledArray = [...array]; // 创建数组的副本
    for (let i = shuffledArray.length - 1; i > 0; i--) {
        const j = Random.getUniformInt(0, i); // 生成随机索引
        // 交换元素
        [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]];
    }
    return shuffledArray;
}/**
 * 计算两点之间的角度
 * @param p1 点1
 * @param p2 点2
 * @returns 角度
 */
export function getAngle(p1: { x: number, y: number }, p2: { x: number, y: number }) {
    const x = p2.x - p1.x;
    const y = p2.y - p1.y;
    return Trigfill.atan2(y, x) * 180 / Math.PI - 90;
}

/**
 * 根据角度计算出单位速度向量
 * @param angle 角度
 * @returns 速度向量
 */
export function getSpeed(angle: number,) {
    return {
        x: -Trigfill.sin(angle * Math.PI / 180),
        y: Trigfill.cos(angle * Math.PI / 180)
    }
}

/**
 * 两个点之间的距离
 * @param p1 点1
 * @param p2 点2
 * @returns 距离
 */
export function getDistance(p1: { x: number, y: number }, p2: { x: number, y: number }) {
    return Math.floor(Math.sqrt((p1.x - p2.x) * (p1.x - p2.x) + (p1.y - p2.y) * (p1.y - p2.y)));
}

/**
 * 一个点绕给定中心点进行旋转
 * @param center   中心点
 * @param point    要旋转的点
 * @param angle    旋转角度
 * @returns        旋转后的点
 */
export function rotatePointAround(center: { x: number, y: number }, point: { x: number, y: number }, angle: number): { x: number, y: number } {
    const cos = Trigfill.cos(angle);
    const sin = Trigfill.sin(angle);

    // 平移点到原点
    const dx = point.x - center.x;
    const dy = point.y - center.y;

    // 进行旋转
    const xNew = dx * cos - dy * sin + center.x;
    const yNew = dx * sin + dy * cos + center.y;

    return { x: xNew, y: yNew };
}
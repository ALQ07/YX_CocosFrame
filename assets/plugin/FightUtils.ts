import { Trigfill } from "./Fighting/Math";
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
  GM = 0, // GM测试战斗
  Normal = 1, // 普通关卡
  Hard = 2, // 精英关卡
  Abyss = 3,  // 深渊关卡
  Global = 4, // 全球关卡
  GuildBoss = 5,  // 公会BOSS
  ZhongMo = 6,  // 终末危机
}

export enum TriggerEnum {
  None = 0,
  Always = 1,
  Init = 2,
}

export enum BoxType {
  Circle = 0,
  Rectangle = 1
}

export interface Point {
  x: number;
  y: number;
}

export interface Ray {
  origin: Point;
  direction: Point;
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
  radius?: number,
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
  hatred?: number,
  hatredFactor?: number,
}

export interface PlayerAllAttrs {
  playerAttrs: { [key: number]: number },
  soldierAttrs: { [key: number]: { [key: number]: number } }
}

export enum ShowType {
  DAMAGE_MONSTER = 0,
  DAMAGE_SOLDIER = 1,
  DAMAGE_WALL = 2,
  TIP_MONSTER = 3,
  TIP_SOLDIER = 4,
  TIP_WALL = 5,
}

export interface WaveInfo {
  wave_id: number,
  wave: number,
  time: number,
  enemy_id: number,
  enemy_qty: number,
  enemy_num: number,
  time_lag: number,
  addType: number,
  enemy_atk: number,
  enemy_hp: number,
  normal_add: number,
  boss_add: number,
  MonsterNunRangeRatio: number,
  TriggerTurntable: number,
  road: number[]
}

export interface GeInfo {
  skillId: number,
  count: number,
  geIds: number[]
}

/**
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
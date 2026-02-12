
import { UnitParams, UnitType } from "../FightUtils";
import AbilitySystemComponent from "../GAS/Runtime/Component/AbilitySystemComponent";
import Fighting from "./Fighting";
import ColliderComponent from "./UnitComponents/ColliderComponent";
import MoveComponent from "./UnitComponents/MoveComponent";
import RenderComponent from "./UnitComponents/RenderComponent";
import TimerComponent from "./UnitComponents/TimerComponent";
import UnitMonster from "./Units/UnitMonster";

export default class UnitBase {
    public name: string;
    public id: number;
    public groupIndex: number[]; // 连发索引
    public target: UnitMonster = null; // 目标单位
    public targetPos: { x: number, y: number } = null; // 目标位置
    public oldTargets: UnitMonster[] = []; // 历史目标列表
    public attackCount: number = 0;
    public forceTarget: UnitType = null;
    public bloudCriticalCount: number = 0;
    public penetrateCount: number = 0;
    public reboundCount: number = 0;
    public returnCount: number = 0;
    public speedScale: number = 1;
    public speedAdd: number = 0;
    protected _boxType: number;
    protected _asc: AbilitySystemComponent;
    protected _colliderComponent: ColliderComponent;
    protected _moveComponent: MoveComponent;
    protected _renderComponent: RenderComponent;
    protected _timerComponent: TimerComponent;
    protected _velocity: { x: number, y: number };
    protected _speed: number;
    protected _angularVelocity: number;
    protected _backVelocity: { x: number, y: number };
    protected _backLength: number;
    protected _lastPosition: { x: number, y: number } | null = null;
    protected _position: { x: number, y: number };
    protected _lastRotation: number;
    protected _rotation: number;
    protected _lastSize: { width: number, height: number };
    protected _size: { width: number, height: number };
    protected _lastScale: number;
    protected _scale: number;
    protected _originScale: number;
    protected _sizeScale: { x: number, y: number };
    protected _lastRadius: number;
    protected _radius: number;
    protected _active: boolean = true;
    protected _parentTarget: UnitType = null;

    constructor(params: UnitParams) {
        this.id = params.id;
        this.name = params.name;
        this._position = { ...params.position };
        this._velocity = { ...params.velocity };
        this._angularVelocity = params?.angularVelocity ?? 0;
        this._speed = params.speed;
        this._backVelocity = { x: 0, y: 0 };
        this._backLength = 0;
        this._lastSize = { ...params.size };
        this._size = { ...params.size };
        this._lastScale = params.scale;
        this._scale = params.scale;
        this._sizeScale = params.sizeScale ?? { x: 1, y: 1 };  // 非等比缩放
        this._lastRotation = params.rotation;
        this._rotation = params.rotation;
        this._lastRadius = this._size.width / 2;
        this._radius = this._size.width / 2;
        this._parentTarget = params?.parentTarget ?? null;
        this.groupIndex = params?.groupIndex ?? [0, 1];
        this.target = params?.target ?? null;
        this.targetPos = params?.targetPos ?? null;
        this.forceTarget = params?.forceTarget ?? null;
        this.penetrateCount = params?.penetrateCount ?? 0;
        this.reboundCount = params?.reboundCount ?? 0;
        this.returnCount = params?.returnCount ?? 0;
    }

    public get renderComponent() {
        return this._renderComponent;
    }

    public set renderComponent(value: RenderComponent) {
        this._renderComponent = value;
    }

    public get colliderComponent() {
        return this._colliderComponent;
    }

    public set colliderComponent(value: ColliderComponent) {
        this._colliderComponent = value;
    }

    public get timerComponent() {
        return this._timerComponent;
    }

    public set timerComponent(value: TimerComponent) {
        this._timerComponent = value;
    }

    public get moveComponent() {
        return this._moveComponent;
    }

    public set moveComponent(value: MoveComponent) {
        this._moveComponent = value;
    }

    public get boxType() {
        return this._boxType;
    }

    public get active() {
        return this._active;
    }

    public set active(value: boolean) {
        this._active = value;
    }

    public get velocity(): { x: number, y: number } {
        return this._velocity;
    }

    public set velocity(value: { x: number, y: number }) {
        this._velocity = value;
    }

    public getVelocity(): { x: number, y: number } {
        return { x: this._velocity.x * this._speed * (1 + this.speedAdd) * this.speedScale, y: this._velocity.y * this._speed * (1 + this.speedAdd) * this.speedScale };
    }

    public get angularVelocity(): number {
        return this._angularVelocity;
    }

    public set angularVelocity(value: number) {
        this._angularVelocity = value;
    }

    public get speed(): number {
        return this._speed;
    }

    public set speed(value: number) {
        this._speed = value;
    }

    public get backVelocity(): { x: number, y: number } {
        return this._backVelocity;
    }

    public set backVelocity(value: { x: number, y: number }) {
        this._backVelocity = value;
    }

    public get backLength(): number {
        return this._backLength;
    }

    public set backLength(value: number) {
        this._backLength = value;
    }

    public get position(): { x: number, y: number } {
        return this._position;
    }

    public set position(value: { x: number, y: number }) {
        this._lastPosition = { ...this._position };
        this._position = value;
        Fighting.Instance.fightUI?.updateUnitPosition(this, value);
    }

    public get lastPosition(): { x: number, y: number } {
        return this._lastPosition;
    }

    public get rotation() {
        return this._rotation;
    }

    public set rotation(value: number) {
        this._lastRotation = this._rotation;
        this._rotation = value;
        Fighting.Instance.fightUI?.updateUnitRotation(this, value);
    }

    public get lastRotation() {
        return this._lastRotation;
    }

    public get size(): { width: number, height: number } {
        return this._size;
    }

    public set size(value: { width: number, height: number }) {
        this._lastSize = { ...this._size };
        this._size = value;
        Fighting.Instance.fightUI?.updateUnitSize(this);
    }

    public get scale(): number {
        return this._scale;
    }

    public get lastScale(): number {
        return this._lastScale;
    }

    public get originScale(): number {
        return this._originScale;
    }

    public get sizeScale(): { x: number, y: number } {
        return this._sizeScale;
    }

    public set sizeScale(value: { x: number, y: number }) {
        this._sizeScale = value;
        Fighting.Instance.fightUI?.updateUnitScale(this);
    }

    public set scale(value: number) {
        this._lastScale = this._scale;
        this._scale = value;
        Fighting.Instance.fightUI?.updateUnitScale(this);
    }

    public get lastSize(): { width: number, height: number } {
        return this._lastSize;
    }

    public get radius() {
        return this._radius;
    }

    public set radius(value: number) {
        this._lastRadius = this._radius;
        this._radius = value;
    }

    public get lastRadius() {
        return this._lastRadius;
    }

    public set asc(asc: AbilitySystemComponent) {
        this._asc = asc;
    }

    public get asc(): AbilitySystemComponent {
        return this._asc;
    }

    public get parentTarget(): UnitType {
        return this._parentTarget;
    }

    update(dt: number) {
        if (!this.active) return;
        this._moveComponent?.update(dt);
        this._timerComponent?.update(dt);
    }

    destory() {
        this._active = false;
    }
}

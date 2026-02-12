import { FightEventList } from '../FightMgr/FightEventMgr/FightEventList';
import FightEventMgr from '../FightMgr/FightEventMgr/FightEventMgr';
import { UnitParams } from "../FightUtils";
import { MonsterList } from '../GAS/GASGen/GMonsterLib';
import AbilitySystemComponent from '../GAS/Runtime/Component/AbilitySystemComponent';
import Fighting from "./Fighting";
import ColliderComponent from "./UnitComponents/ColliderComponent";
import MoveComponent from "./UnitComponents/MoveComponent";
import RenderComponent from "./UnitComponents/RenderComponent";
import TimerComponent from './UnitComponents/TimerComponent';
import UnitBullet from "./Units/UnitBullet";
import UnitCore from './Units/UnitCore';
import UnitMonster from "./Units/UnitMonster";
import UnitPlayer from "./Units/UnitPlayer";
import UnitSoldier from './Units/UnitSoldier';

export default class UnitFactory {
    public static createBullet(asc: AbilitySystemComponent, params: UnitParams, timerParams?: { duration: number, period: number, delate: number, period2?: number, delate2?: number }, autoCheck = true) {
        // const unitInfo = UnitLists[params.id];
        // const bullet = new UnitBullet({ ...params, size: { width: params.size.width * unitInfo.scale, height: params.size.height * unitInfo.scale } });
        const bullet = new UnitBullet(params);
        bullet.asc = asc;
        Fighting.Instance.addUnit(bullet);

        bullet.renderComponent = new RenderComponent(bullet);
        bullet.renderComponent.init();
        bullet.moveComponent = new MoveComponent(bullet);
        bullet.moveComponent.initBullet(params.id);
        bullet.colliderComponent = new ColliderComponent(bullet, autoCheck);
        if (timerParams) {
            bullet.timerComponent = new TimerComponent(bullet, timerParams);
        }
        FightEventMgr.Instance.Emit(`${FightEventList.UNIT_CREATE}-${bullet.id}`, { self: bullet, target: params.parentTarget });
        return bullet;
    }

    public static createMonster(asc: AbilitySystemComponent, params: UnitParams) {
        const monsterInfo = MonsterList[params.id];
        const monster = new UnitMonster({ ...params, size: { width: params.size.width * monsterInfo.scale / 100, height: params.size.height * monsterInfo.scale / 100 } });
        // const monster = new UnitMonster(params);
        monster.asc = asc;
        monster.asc.unit = monster;
        Fighting.Instance.addUnit(monster);
        monster.renderComponent = new RenderComponent(monster);
        monster.renderComponent.init();
        monster.moveComponent = new MoveComponent(monster);
        monster.moveComponent.initMonster(params.id);
        monster.colliderComponent = new ColliderComponent(monster);
        return monster;
    }

    public static createSoldier(asc: AbilitySystemComponent, params: UnitParams, team: number) {
        const solider = new UnitSoldier(params, team);
        solider.asc = asc;
        solider.asc.unit = solider;
        Fighting.Instance.addUnit(solider);

        solider.renderComponent = new RenderComponent(solider);
        solider.renderComponent.init();
        return solider;
    }

    public static createPlayer(params: UnitParams) {
        const player = new UnitPlayer(params);
        Fighting.Instance.addUnit(player);

        player.renderComponent = new RenderComponent(player);
        player.renderComponent.init();
        return player;
    }

    public static createCore(params: UnitParams) {
        const core = new UnitCore(params);
        Fighting.Instance.addUnit(core);

        core.renderComponent = new RenderComponent(core);
        core.renderComponent.init();
        return core;
    }

    public static createEmpty(asc: AbilitySystemComponent, params: UnitParams, timerParams?: { duration: number, period: number, delate: number }, autoCheck = true) {
        const empty = new UnitBullet(params);
        empty.asc = asc;
        Fighting.Instance.addUnit(empty);

        empty.colliderComponent = new ColliderComponent(empty, autoCheck);
        if (timerParams) {
            empty.timerComponent = new TimerComponent(empty, timerParams);
        }
        return empty;
    }
}
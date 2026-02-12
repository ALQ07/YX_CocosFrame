import { _decorator } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import GM from 'db://assets/GM/GM';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import Utils from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('FreeTicketRed')
export class FreeTicketRed extends RedPointBase {
  constructor() {
    super();
    this.type = eRedPointType.Normal;
    this.redName = "FreeTicketRed";
    this.list = [
      "player.rescueSystem.ticket", "player.rescueSystem.ticket.todayNum", "player.rescueSystem.ticket.ticketTime", "player.playerInfo.level"
    ];
  }
  public OnListenDataChange(): eRedPointState {
    let lv = GM.player.playerInfo.level;
    if (lv < excel.Fuction_function[17].condition_num[0]) {
      return;
    }
    if (!GM.player.rescueSystem) {
      return;
    }
    let ticketInfo = GM.player.rescueSystem.ticket;
    if (!ticketInfo.ticketTime) {
      return 1;
    }
    let ticketTimes = ticketInfo.ticketTime + ticketInfo.todayNum * 7200;
    const currentTime = Math.floor(Utils.getNowTime() / 1000);
    if (currentTime < ticketTimes || ticketInfo.todayNum >= 3) {
      return 0;
    }
    return 1
  }
}
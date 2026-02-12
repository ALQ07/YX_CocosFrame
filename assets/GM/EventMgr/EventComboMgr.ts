import { Component, Node } from "cc";
import { excel } from "../DataMgr/ExcelData/excel";
import GM from "../GM";
import { EventID, EventMsg } from "./EventMgr";
import { UIComponent } from "../UIMgr/UIComponent";
import { UIEnum } from "../UIMgr/UIList";

interface ISingleCondition {
    eventID: EventID;   //事件ID
    eventIDParam: string; //事件ID的参数
    compType: string; //对比类型
    targetValue: string; //结果值
}

/**
 * 事件组合管理
 */
export default class EventComboMgr {
    public static readonly keyPreffix: string = "EventComboListenKey";
    private static instance: EventComboMgr;
    private node: Node;
    private combosExcel: { readonly [index: string]: excel.Ievent_comboRow };
    protected constructor() { }

    public static getInstance(): EventComboMgr {
        if (!EventComboMgr.instance) {
            EventComboMgr.instance = new EventComboMgr();
        }
        return EventComboMgr.instance;
    }

    public Init(mainNode: Node) {
        let n = new Node();
        n.name = 'EventComboMgr';
        n.parent = mainNode;
        this.node = n;

    }


    public Listen(comboID: number, callback: () => void, target: Component | Node) {
        GM.EventMgr.Listen([EventComboMgr.keyPreffix + comboID], callback, target);
    }

    public Run() {
        this.combosExcel = excel.event_combo;
        for (const comboID in this.combosExcel) {
            if (!this.combosExcel.hasOwnProperty(comboID)) continue;
            const combo = this.combosExcel[comboID];
            const conditionList = this.GetConditions(comboID);
            const EventIDs = conditionList.map(c => c.eventID);
            GM.EventMgr.Listen(EventIDs, (key: EventID, data: EventMsg) => {
                const complete = this.IsAllEventOK(conditionList, key, data);
                if (complete) {
                    //TODO:执行事件组合
                    GM.EventMgr.Emit(EventComboMgr.keyPreffix + comboID, null);
                }
            }, this.node);
        }
    }

    private IsAllEventOK(conditionList: ISingleCondition[], key: EventID, data: EventMsg): boolean {
        let flag = true;
        for (let i = 0; i < conditionList.length; ++i) {
            const condition = conditionList[i];
            if (GM.DataMgr.PlayerMgr.CheckDataPath(condition.eventID + "")) {//缓存数据
                let dataPath = condition.eventID + "";
                dataPath = dataPath.replace("*", condition.eventIDParam + "");
                const v = GM.DataMgr.PlayerMgr.GetData(dataPath);
                flag &&= this.compare(v, condition.compType, condition.targetValue);
            }
            else if (condition.eventID == GM.EventMgr.EventList.UI_TYPE_UI_OPEN) {//ui打开
                let currentUIPrefaUrl = "";
                if (key == GM.EventMgr.EventList.UI_TYPE_UI_OPEN) {
                    currentUIPrefaUrl = (data as Node).getComponent(UIComponent).prefabUrl;
                }
                else {
                    currentUIPrefaUrl = GM.UIMgr.getTopUI().getComponent(UIComponent).prefabUrl;
                }

                const v = UIEnum[condition.targetValue].prefab;
                flag &&= this.compare(v, condition.compType, currentUIPrefaUrl);
            }
            else if (condition.eventID == GM.EventMgr.EventList.UI_TYPE_UI_CLOSE) {//ui关闭
                const v = UIEnum[condition.targetValue].prefab;
                flag &&= this.compare(v, condition.compType, data);
            }
            else if (condition.eventID == GM.EventMgr.EventList.GUIDE_NODE_READY) {
                flag &&= this.compare(condition.targetValue, condition.compType, data);
            }
        }
        return flag;
    }

    private GetConditions(comboID: string): ISingleCondition[] {
        const combo = this.combosExcel[comboID];
        const len = combo.EventConditionNumber.length;
        if (len != combo.EventConditionValue1.length
            || len != combo.ParameterRelationship.length
            || len != combo.EventReslutValue.length
        ) {
            console.error("事件组合参数错误");
            return [];
        }


        const cs: ISingleCondition[] = [];
        for (let index = 0; index < len; index++) {
            cs.push({
                eventID: excel.event_simple[combo.EventConditionNumber[index]].event,
                eventIDParam: combo.EventConditionValue1[index],
                compType: combo.ParameterRelationship[index],
                targetValue: combo.EventReslutValue[index]
            });
        }

        return cs;
    }

    private compare(data1, operator, data2) {
        switch (operator) {
            case "=": return data1 == data2;
            case ">": return data1 > data2;
            case ">=": return data1 >= data2;
            case "<": return data1 < data2;
            case "<=": return data1 <= data2;
            case "!=": return data1 != data2;
        }
        console.error("unknow operator:" + operator);
        return false;
    }

}
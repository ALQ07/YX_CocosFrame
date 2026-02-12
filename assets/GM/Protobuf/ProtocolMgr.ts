import { pb } from "./pb";
import { ProtocolIDEnum, ProtocolTypeEnum } from "./pbenum";

export interface MessageFiledInfo {
    message: string,
    type: any,
    bMap: boolean,
    bArray: boolean,
}

export const PB_Message = {
    PB_MESSAGE_ID: "uid",
    PB_MESSAGE_KEY: "formid",//指向策划表格id
    PB_MESSAGE_ROOT: "t_Player",//根数据类型名
    PB_MESSAGE_PREFIX: "t_",//数据类型名前缀
    PB_MESSAGE_CLEAN: "_clean"//清理字段
}

export default class ProtocolMgr {


    private static instance: ProtocolMgr;

    public static getInstance(): ProtocolMgr {
        if (!ProtocolMgr.instance) {
            ProtocolMgr.instance = new ProtocolMgr();
        }
        return ProtocolMgr.instance;
    }

    //构造方法
    protected constructor() {

    }

    start() {

    }

    /**
     * 获取对应协议号服务器发往客户端的pb message类型
     * @param protoid 协议号
     */
    GetMessageSC(protoid: number): { message: string, type: any } {
        let pinfo = [protoid.toString()];
        console.assert(!!pinfo, "Invalid proto id: " + protoid);
        return ProtocolIDEnum[protoid.toString()] && ProtocolIDEnum[protoid.toString()].SC;
    }

    /**
     * 获取对应协议号客户端发往服务器的pb message类型
     * @param protoid 协议号
     */
    GetMessageCS(protoid: number): { message: string, type: any } {
        return ProtocolIDEnum[protoid.toString()] && ProtocolIDEnum[protoid.toString()].CS;
    }

    /**
     * 获取导出文件pbenum.ts中 pb message 的信息。
     * @param msgObj pb message 名
     */
    GetMessageInfo(message: string, key: string): MessageFiledInfo {

        console.assert(ProtocolTypeEnum[message], "Not found! message:" + message);
        console.assert(ProtocolTypeEnum[message][key], "Not found! message:" + message + " key:" + key);

        return ProtocolTypeEnum[message][key];
    }

    /**
     * 根据父消息信息获取子消息信息
     *
     * @param parentMsgInfo 父消息信息
     * @returns 子消息信息，如果父消息信息不是数组类型则返回父消息信息的副本，否则返回undefined
     */
    GetMessageInfoByParent(parentMsgInfo: MessageFiledInfo) {
        if (parentMsgInfo.bArray || parentMsgInfo.bMap) {
            const subMsgInfo = { ...parentMsgInfo };
            subMsgInfo.bArray = false;  // 父消息信息是数组类型，子消息必定不能是数组类型
            subMsgInfo.bMap = false;    // 父消息信息是map类型，子消息必定不是map类型
            return subMsgInfo;
        } else {
            console.error("ProtocolMgr.GetMessageInfoByParentMessageInfo error:" + parentMsgInfo.message);
        }
    }


    /**
     * 判断是否为PbBaseType
     *
     * @param msgInfo 消息字段信息
     * @returns 若不是bMap类型，或者类型为number、string，或者为bArray类型，则返回true；否则返回false
     */
    IsPbBaseType(msgInfo: MessageFiledInfo) {
        return msgInfo.type == "number" || msgInfo.type == "string" || msgInfo.bArray;
    }

    /**
     * 判断给定的 MessageFiledInfo 是否为 PbMap 类型
     *
     * @param msgInfo 要判断的消息字段信息
     * @returns 如果为 PbMap 类型则返回 true，否则返回 false
     */
    IsPbMap(msgInfo: MessageFiledInfo) {
        return msgInfo.bMap;
    }

    /**
     * 判断消息信息是否protobuf中的repeadted修饰
     *
     * @param msgInfo 消息信息对象
     * @returns 返回布尔值数组，表示是否重复
     */
    IsRepeated(msgInfo: MessageFiledInfo) {
        return msgInfo.bArray || msgInfo.bMap ? true : false;
    }

    IsExtendedDataType(msgInfo: MessageFiledInfo) {
        if (!msgInfo) {
            return false;
        }
        if (!msgInfo.message) {
            return false;
        }
        return msgInfo.message.indexOf(PB_Message.PB_MESSAGE_PREFIX) == 0;
    }

    IsClean(data: any) {
        return data && data[PB_Message.PB_MESSAGE_CLEAN] == 1;
    }



    /**
     * 获取给定消息字段信息中，key 的值
     *
     * @param obj 任意类型的对象
     * @param key 键值
     * @returns 返回给定对象的 key 值
     */
    GetMessageValue(obj: any, key: string) {
        console.assert(!!obj[key], "Not found! key:" + key);
        return obj[key];

    }

    /**
     * 获取表单ID
     *
     * @param obj 任意类型的对象
     * @returns 返回表单ID，即对象中PB_MESSAGE_KEY对应的值
     */
    GetFormID(obj: any) {
        return obj && obj[PB_Message.PB_MESSAGE_KEY];
    }

    /**
     * 判断给定的键是否需要从映射中删除
     *
     * @param key 键值
     * @returns 如果键对应的值为负数，则返回true，否则返回false
     */
    IsDeleteFromMap(key: string) {
        return /^-?\d+$/.test(key) && parseInt(key) < 0;
    }

    /**
     * 获取协议数据中的缓存数据,搜索一层数据来匹配缓存数据类型（PB_Message.PB_MESSAGE_ROOT）并返回。
     * @param protoid 
     * @param data 
     */
    TryGetMessageCacheData(protoid: number, data: any): pb.It_Player[] {
        const obj = data//this.GetMessageSC(protoid).type.toObject(data)
        const msg = this.GetMessageSC(protoid).message;
        if (PB_Message.PB_MESSAGE_ROOT == msg) {
            return data;
        }
        for (const key in obj) {
            const msginfo = this.GetMessageInfo(msg, key);
            if (PB_Message.PB_MESSAGE_ROOT == msginfo.message) {
                if (msginfo.bArray || msginfo.bMap) {
                    return obj[key];
                }
                else {
                    return [obj[key]];
                }

            }
        }

        return null;
    }

    /**
     * 是最开始的数据协议（登录）
     * @param protoid 协议号
     */
    IsLoginProtocol(protoid: number) {
        if (101 == protoid) { //登录协议
            return true;
        }
        return false;
    }


}
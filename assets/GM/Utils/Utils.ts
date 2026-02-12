import { assetManager, error, ImageAsset, Layout, Mask, Node, ScrollView, Sprite, SpriteFrame, Texture2D, UITransform } from "cc";
import GM from "../../GM/GM";
import { excel } from "../DataMgr/ExcelData/excel";
import { UIEnum } from "../UIMgr/UIList";
import { UIArg } from "../UIMgr/UIMgr";
import { HttpHelper } from "./HttpHelper";

export interface ConfirmConfig {
    txt?: string;
    toggleTxt?: string;
    confirmTxt?: string;
    cancelTxt?: string;
    title?: string;
    itemData?: { id: number, name: string, num: number }
    onConfirm?: (isChecked?: boolean) => void;
    onCancel?: (isChecked?: boolean) => void;
    onClose?: () => void;
    canClose?: boolean;
    showCancel?: boolean;
    showClose?: boolean;
}

export enum SpriteType {
    default = 0, //默认
    icon = 1,   //icon
    quailityIcon = 2,//品质icon
    boxIcon = 3,//升级宝箱图片
    coreIcon = 4,//核心图片
    quaility = 5,//品质icon
    equip = 6,//装备
    spear = 7,//枪械
    role = 8,//角色
    skill = 9,//核心技能
    UIIcon = 10,//UI图标
    douBingBg = 11,//豆兵底图
    douBingType = 12,//豆兵类型
    HomeLevel = 13,//关卡图片
    Fuction = 14,//玩法icon图片

}

export const SpritePathRoot = {
    0: '',
    1: 'UI/Equip/',
    2: 'modules/Common/Version/item_type/',
    3: 'modules/Common/Version/item/item_box/',
    4: "UI/Skill/",
    5: "UI/ItemQuality/",
    6: "UI/Equip/",
    7: "UI/Settlement/",
    8: "UI/Role/",
    9: "UI/Skill/",
    10: "UI/icon/",
    11: "UI/doubing/dbquality/",
    12: "UI/doubing/type/",
    13: "UI/UiHome/",
    14: "UI/Fuction/",
}

export interface RandomItem {
    Weight: number
}

export default class Utils {
    static isValid: any;
    public static getLocalData(key: string) {
        let data = localStorage.getItem(key) ? JSON.parse(localStorage.getItem(key)) : {};
        if (data) {
            const playerdata = data[GM.DataMgr.PlayerMgr.player.playerInfo.uid.toString()];
            if (playerdata != null && playerdata != undefined) {
                return playerdata;
            }
        }
        return null;
    }

    public static setLocalData(key: string, value: any) {
        let data = localStorage.getItem(key) ? JSON.parse(localStorage.getItem(key)) : {};
        data[GM.DataMgr.PlayerMgr.player.playerInfo.uid.toString()] = value;
        localStorage.setItem(key, JSON.stringify(data));
    }

    public static getLocalDataByUid(key: string, uid: string) {
        let data = localStorage.getItem(key) ? JSON.parse(localStorage.getItem(key)) : {};
        if (data) {
            const playerdata = data[uid];
            if (playerdata !== undefined && playerdata !== null) {
                return playerdata;
            }
        }
        return null;
    }

    public static setLocalDataByUid(key: string, uid: string, value: any) {
        let data = localStorage.getItem(key) ? JSON.parse(localStorage.getItem(key)) : {};
        data[uid] = value;
        localStorage.setItem(key, JSON.stringify(data));
    }

    public static ArrayHandle<T>(arr1: Array<T>, arr2: Array<T>): Array<T> {
        let set1 = new Set(arr1);
        let set2 = new Set(arr2);
        let subset = [];
        for (let item of set1) {
            if (!set2.has(item)) {
                subset.push(item);
            }
        }
        return subset;
    }

    public static formatTime(time0: number): { year: number, month: number, day: number, hour: number, minute: number, second: number } {
        const time = new Date(time0);
        const year = time.getFullYear();
        const month = time.getMonth() + 1;
        const day = time.getDate();
        const hour = time.getHours();
        const minute = time.getMinutes();
        const second = time.getSeconds();
        return { year, month, day, hour, minute, second };
    }

    /**
     * 获取当前服务器时间戳(毫秒)
     */
    public static getNowTime() {
        return GM.Network.GetServerTime() * 1000;
    }

    /**
     *  获取当前服务器时间
     * @returns 
     */
    public static getNow() {
        return new Date(GM.Network.GetServerTime() * 1000);
    }

    public static getText(id: number, language: number = 0, arg: string[] = null) {
        if (language != 0) {
            //TODO:返回其他语种 
        }
        if (!excel.Message_mes[id]) {
            //error("id" + id + "在mes表找不到");
            return `${id}不在mes表`;
        }
        // return excel.Message_mes[id].message_zh_CN;
        if (arg == null) {
            return excel.Message_mes[id].message_zh_CN;
        }

        let sysTxt = excel.Message_mes[id].message_zh_CN;
        sysTxt = sysTxt.replace(/%s/g, '%d');//此刻全为%d
        let pattern = /%d/g;// 定义查找模式，%d为要查找的内容，g表示全局匹配
        let matches = sysTxt.match(pattern);
        let sysTxtLen = matches ? matches.length : 0;// 返回匹配到的%d的数量，如果没有匹配到则返回0 

        if (sysTxtLen == 0) {
            return sysTxt;
        }
        let min = Math.min(arg.length, sysTxtLen);
        for (let i = 0; i < min; i++) {
            sysTxt = sysTxt.replace('%d', arg[i]);
        }
        return sysTxt;
    }

    public static getMapLength(map: any) {
        let length = 0;
        if (!map) {
            return length = 0;
        }
        Object.values(map).forEach(item => length++);
        return length;
    }

    public static daysBetweenTimestamps(timestamp1: number): { day: number, hours: number } {
        let date1 = new Date(timestamp1).getTime();
        let date2 = this.getNowTime();
        // 确保日期1是较早的日期  
        if (date1 > date2) {
            [date1, date2] = [date2, date1];
        }
        const oneDayInMilliseconds = 24 * 60 * 60 * 1000; // 一天的毫秒数  
        const oneHoursInMilliseconds = 60 * 60 * 1000;    // 一小时的毫秒数  
        const differenceInMilliseconds = date2 - date1;   // 两个日期之间的毫秒数差异  
        const daysBetween = Math.floor(differenceInMilliseconds / oneDayInMilliseconds); // 转换为天数并向下取整  
        const hoursBetween = Math.ceil(differenceInMilliseconds / oneHoursInMilliseconds); // 转换为小时并向上取整  
        return { day: daysBetween, hours: hoursBetween };
    }

    /**
     * 将数字转换成单位文本
     * @param num 数量
     * @param reserve 预留小数点数 默认2
     * @returns 返回格式单位
     */
    public static numConvertUnit(num: number, reserve = 2) {
        const Thousands = 10000;
        const hundredMillions = 100000000;
        const trillion = hundredMillions * Thousands;
        if (num < Thousands) {
            return num.toString();
        } else if (num >= Thousands && num < hundredMillions) {
            return (num / Thousands).toFixed(reserve).toString() + '万';
        } else if (num >= hundredMillions && num < trillion) {
            return (num / hundredMillions).toFixed(reserve).toString() + '亿';
        } else {
            return (num / trillion).toFixed(reserve).toString() + '兆亿';
        }
    }

    //获取时分秒剩余时间  传入剩余时间 秒-s
    public static convertToHHMMSS(seconds: number, type: number = 0) {
        const hours = Math.floor(seconds / 3600);
        const remainingSeconds = seconds - hours * 3600;
        const minutes = Math.floor(remainingSeconds / 60);
        const remainingSeconds2 = Math.floor(remainingSeconds - minutes * 60) //remainingSeconds % 60;
        if (type != 0) return `${minutes.toString().padStart(2, '0')}:${remainingSeconds2.toString().padStart(2, '0')}`;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds2.toString().padStart(2, '0')}`;
    }

    /**
     * 获取大数字显示文本，小于百万直接显示数字文本，大于百万小于亿显示两位小数万为单位，大于亿保留两位小数以亿为单位
     * @param num 
     * @param reserve 预留小数点数 默认2
     * @returns 
     */
    public static GetBigNumTxt(num: number, reserve = 2) {
        const temp = Math.abs(num);
        if (temp < 1000000) {
            return num.toString();
        } else if (temp < 100000000) {
            return (num / 10000).toFixed(reserve) + "万";
        } else if (temp < 1000000000000) {
            return (num / 100000000).toFixed(reserve) + "亿";
        } else {
            return (num / 1000000000000).toFixed(reserve) + "兆亿";
        }
    }

    /**
    * 将传入的秒数转换为 00:00 格式的时间字符串
    * @param seconds 总秒数
    * @returns 格式化后的时间字符串，格式为 00:00
    */
    public static formatSecondsToTime(seconds: number): string {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        const paddedMinutes = minutes.toString().padStart(2, '0');
        const paddedSeconds = remainingSeconds.toString().padStart(2, '0');
        return `${paddedMinutes}:${paddedSeconds}`;
    }

    /**
     * 弹窗信息
     * @param msg 提示内容
     */
    public static ShowTip(msg: string, itemId?: number) {
        GM.UIMgr.Open(UIEnum.UITips, { text: msg, itemId } as UIArg)
    }

    /**
     * 设置SpriteFrame
     * @param target 目标节点
     * @param path 资源路径
     * @param type 资源类型
     * @param onComplete 完成回调
     */
    public static setSpriteFrame(target: Sprite | Node, path: string, type: number = SpriteType.default, onComplete?: (err?: Error) => void): void {
        if (!target) {
            console.error("target is null");
            return;
        }
        if (!path) {
            console.error("path is null");
            return;
        }
        let fullpath = `${SpritePathRoot[type || 0]}${path}/spriteFrame`;
        if (!path && type == SpriteType.icon) {
            fullpath = 'modules/Common/Version/item/item_icon/10100002/spriteFrame'
        }
        GM.ResMgr.Res.load(fullpath, SpriteFrame, (err, spriteframe) => {
            if (target instanceof Node) {
                if (err) {
                    console.error(`节点：${target.name},资源缺失：${fullpath}`);
                }
                if (!err && target.isValid) {
                    const spr = target.getComponent(Sprite);
                    if (spr) {
                        spr.spriteFrame = spriteframe;
                    } else {
                        console.error(`不是精灵节点`);
                    }
                }
            } else {
                if (err) {
                    console.error(`节点：${target.node.name}资源缺失：${fullpath}`);
                }
                if (!err && target.isValid) {
                    target.spriteFrame = spriteframe;
                }
            }
            onComplete && onComplete(err);
        })
    }

    /**
     * 设置头像
     * @param target 目标节点
     * @param path 头像路径或网络连接
     */
    public static setProfile(target: Sprite, path: string) {
        if (/^http.*/.test(path)) {
            assetManager.loadRemote<ImageAsset>(path, { ext: '.png' }, (err, imageAsset) => {
                if (err) {
                    error(err);
                    return;
                }
                if (!target.isValid) {
                    return;
                }
                const spriteframe = new SpriteFrame();
                const texture = new Texture2D();
                texture.image = imageAsset;
                spriteframe.texture = texture;
                target.spriteFrame = spriteframe;
            });
        } else {
            this.setSpriteFrame(target, `modules/Common/Version/role/icon/${path ? path : excel.Constant_constant[5].Value5}`);
        }
    }

    public static excelArrayCutting(arr: number[]): { ids: number[], values: number[] } {
        var ids: number[] = [];
        var values: number[] = [];
        for (let index = 0; index < arr.length; index++) {
            if (index % 2 == 0 && arr[index + 1] > 0) {
                ids.push(arr[index]);
                values.push(arr[index + 1]);
            }
        }
        return {
            ids: ids,
            values: values,
        }
    }

    /**
     * 敏感词检测
     * @param txt 待检测文本
     * @param callback 检测完成回调
     * @param tips 检测不通过提示文本
     */
    public static WordVerificationPassed(txt: string, callback: (status: boolean) => void, tips?: string) {
        const data = {
            undetectedStr: txt,
        };

        HttpHelper.Http('GET', "https://cn-knight-wss.atm.run/snesitive/DetectionWords", data, (error, data) => {
            console.log(error);
            console.log(data);
            const json = JSON.parse(data);
            if (json.status) {
                callback(true);
            } else {
                callback(false);
                this.ShowTip(tips ? tips : '包含敏感字符，请修改内容后重试！');
            }
        });
    }

    /** 使ScrollView居中对齐, 一次性功能，请先在ScrollView稳定状态下使用 */
    public static AlignCenterOfScrollView(scrollView: ScrollView): void {
        let mask = scrollView.getComponentInChildren(Mask)?.getComponent(UITransform);
        let content = scrollView.content?.getComponent(UITransform);
        if (!mask || !content) return;

        scrollView.content.getComponent(Layout)?.updateLayout();
        if (scrollView.horizontal && content.contentSize.width < mask.contentSize.width)
            mask.width = content.contentSize.width;
        if (scrollView.vertical && content.contentSize.height < mask.contentSize.height)
            mask.height = content.contentSize.height;
    }

    /** 可变长富文本 */
    public static ResizableRichText(htmlText: string): { readonly length: number, readonly text: string, resize(length?: number): string } {
        let words: string[] = [], tagBeginIndex = -1;
        for (let index = 0, length = htmlText.length; index < length; index++) {
            let s = htmlText.charAt(index), tag = false, end = -1;
            if (s == "<") {
                end = htmlText.indexOf(">", index);
                if (end != -1) {
                    tag = true, s = htmlText.substring(index, end + 1);
                }
            } else if (s == "&") {
                end = htmlText.indexOf(";", index);
                if (end != -1) {
                    s = htmlText.substring(index, end + 1);
                    if (s != "&lt;" && s != "&gt;" && s != "&amp;" && s != "&quot;" && s != "&apos;") {
                        s = "&", end = -1;
                    }
                }
            }
            if (tagBeginIndex != -1) words[tagBeginIndex] += s;
            else words.push(s);
            if (!tag) tagBeginIndex = -1;
            else if (tagBeginIndex == -1) tagBeginIndex = words.length - 1;
            if (end != -1) index = end;
        }
        let wordsLength = words.length;
        if (tagBeginIndex != -1 && wordsLength > 0) {
            if (wordsLength > 1) words[wordsLength - 2] += words[wordsLength - 1];
            words.length = --wordsLength;
        }
        return {
            length: wordsLength,
            text: htmlText,
            resize: (length?: number) => words.slice(0, length).join("") + (length < words.length ? "</>" : ""),
        }
    }

    //判断该功能是否开启
    public static FunctionOpen(id: number, showTips: boolean = false) {
        const player = GM.DataMgr.PlayerMgr.player;
        const func = excel.Fuction_function[id];
        if (!func.is_regular) {
            if (showTips) {
                this.ShowTip(`${func.FunctionName}未开放`);
                //GM.PopTips(`${excel.rdtext_rdtext[63].Content.replace('%s', func.FunctionName)}`);
            }
            return false;
        }
        const playerLv = player.playerInfo.level;
        if (!player?.functionMap[id]?.isLock) {
            if (showTips) {
                switch (func.condition[0]) {
                    case 1:
                        this.ShowTip(`${func.FunctionName}需要${func.condition_num}级解锁`);
                        break;
                }
            }
            return false;
        }
        return true;
    }

    public static showConfirm(config: ConfirmConfig) {
        GM.UIMgr.Open(UIEnum.UIConfirm, config as any);
    }

    /**
     * 获取道具信息
     * @param itemId 道具id
     */
    public static getItemInfo(itemId: number) {
        return excel.Item_item[itemId];
    }

    /**
     * 获取品质信息
     * @param itemId 道具id
     * @param quality 品质id
     */
    public static getQualityInfo(itemId: number, quality?: number) {
        const item = excel.Item_item[itemId];
        return excel.Quality_quality[item.QualityType * 1000 + (quality ?? item.Quality)];
    }

    /**
     * 通过品质类型和品质层级来获取
     * @param quality 品质
     * @param qualityType 品质类型
     */
    public static getQualityInfoByType(quality: number, qualityType?: number) {
        return excel.Quality_quality[qualityType * 1000 + quality];
    }

    /**
     * 获取部位信息
     * @param position 部位id
     */
    public static getPositionInfo(position: number) {
        const positions = [
            {
                name: '手套',
                path: 'UI/icon/6',
            },
            {
                name: '头盔',
                path: 'UI/icon/1',
            },
            {
                name: '足具',
                path: 'UI/icon/5',
            },
            {
                name: '衣服',
                path: 'UI/icon/3',
            },
            {
                name: '裤子',
                path: 'UI/icon/4',
            },
            {
                name: '护臂',
                path: 'UI/icon/2',
            },
        ];
        return positions[position - 1] ?? { name: '未知', path: '' };
    }

    /**
     * 传入商店类型得到当前商品列表（排好序）
     * @param shoptype 商店类型
     */
    public static getShopArray(shoptype: number) {
        let shopArray: Array<excel.IShop_shopRow> = [];
        //筛选符合类型且功能解锁
        Object.values(excel.Shop_shop).forEach(item => {
            if (item.shoptype == shoptype && item.is_regular == 1) {
                shopArray.push(item);
            }
        })
        let mallSystem = GM.player.mallSystem;
        shopArray.sort((a, b) => {
            //是够已经解锁
            let isLockA;
            let isLockB;

            let canBuyA = 0;
            let canBuyB = 0;
            let aTimes = mallSystem ? (mallSystem.mallInfo ? (mallSystem.mallInfo[a.ID]?.Purchased || 0) : 0) : 0;
            let bTimes = mallSystem ? (mallSystem.mallInfo ? (mallSystem.mallInfo[b.ID]?.Purchased || 0) : 0) : 0;

            canBuyA = a.Buytimes ? ((a.Buytimes - aTimes) > 0 ? 1 : 0) : 1;
            canBuyB = b.Buytimes ? ((b.Buytimes - bTimes) > 0 ? 1 : 0) : 1;

            if (a.condition.length == 0) {
                isLockA = 1;
            } else {
                switch (a.condition[0][0]) {
                    case 1:
                        isLockA = GM.player.guildSystem.guildBaseInfo.lv >= a.condition[0][1] ? 1 : 0;
                        break;
                    case 2:
                    //TODO:妖盟头衔判断
                    //isLockA = GM.player.guildSystem.guildBaseInfo.minTitleId >= a.UnlockingConditions[1] ? 1 : 0;
                }
            }
            if (b.condition.length == 0) {
                isLockB = 1;
            } else {
                switch (b.condition[0][0]) {
                    case 1:
                        isLockB = GM.player.guildSystem.guildBaseInfo.lv >= b.condition[0][1] ? 1 : 0;
                        break;
                    case 2:
                    //TODO:妖盟头衔判断
                    //isLockB = GM.player.guildSystem.guildBaseInfo.minTitleId >= a.UnlockingConditions[1] ? 1 : 0;
                }
            }

            if (canBuyA == canBuyB) {
                if (isLockA == isLockB) {
                    return a.sort - b.sort;
                } else {
                    return isLockB - isLockA;
                }
            } else {
                return canBuyB - canBuyA;
            }
        })

        return shopArray;
    }

    public static formatSecondsToMinutesSeconds(seconds: number): string {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        // 格式化分钟和秒，确保它们始终是两位数
        const formattedMinutes = String(minutes).padStart(2, '0');
        const formattedSeconds = String(remainingSeconds).padStart(2, '0');

        return `${formattedMinutes}:${formattedSeconds}`;
    }

    public static addGuideAttr(allAttrs): void {
        if (!GM.GuideMgr.guideMap[10102].state) {
            //未完成引导，加上旋风属性
            let coreLevelRow: excel.ICore_CoreLevelRow = excel.Core_CoreLevel[9001];
            for (let i = 0; i < coreLevelRow.Attr1.length; i++) {
                let attrId: number = coreLevelRow.Attr1[i][0];
                if (allAttrs.playerAttrs[attrId]) {
                    allAttrs.playerAttrs[attrId] += coreLevelRow.Attr1[i][1]
                } else {
                    allAttrs.playerAttrs[attrId] = coreLevelRow.Attr1[i][1]
                }
            }
            for (let i = 0; i < coreLevelRow.Attr2.length; i++) {
                let attrId: number = coreLevelRow.Attr2[i][0];
                if (allAttrs[attrId]) {
                    allAttrs.playerAttrs[attrId] += coreLevelRow.Attr2[i][1]
                } else {
                    allAttrs.playerAttrs[attrId] = coreLevelRow.Attr2[i][1]
                }
            }
            for (let i = 0; i < coreLevelRow.Attr3.length; i++) {
                let attrId: number = coreLevelRow.Attr3[i][0];
                if (allAttrs[attrId]) {
                    allAttrs.playerAttrs[attrId] += coreLevelRow.Attr3[i][1]
                } else {
                    allAttrs.playerAttrs[attrId] = coreLevelRow.Attr3[i][1]
                }
            }
        }
    }

    public static getWavesBayLevelId(level: number, count: number = 0) {
        const levelInfo = excel.Scene_Scene[level];
        let enemyatk = levelInfo.enemyatk || 0;
        let enemyhp = levelInfo.enemyhp || 0;
        if (count > 0 && count < 3) {
            enemyatk = levelInfo.enemyatk1 || 0;
            enemyhp = levelInfo.enemyhp1 || 0;
        }
        if (count >= 3) {
            enemyatk = levelInfo.enemyatk2 || 0;
            enemyhp = levelInfo.enemyhp2 || 0;
        }
        console.log(`关卡难度系数为:【攻击】${enemyatk}%,【血量】${enemyhp}%`);
        const waves = levelInfo.sublevelWaves.map(id => {
            return {
                ...excel.Scene_Waves[id],
                enemy_atk: (1 + (excel.Scene_Waves[id].enemy_atk || 0) / 100) * (1 + enemyatk / 100),
                enemy_hp: (1 + (excel.Scene_Waves[id].enemy_hp || 0) / 100) * (1 + enemyhp / 100),
                time: (excel.Scene_Waves[id].time || 0) / 1000,
                time_lag: (excel.Scene_Waves[id].time_lag || 0) / 1000,
            }
        });
        return waves;
    }

    public static RandomByWeight<T extends RandomItem>(items: T[]): T {
        let totalWeight: number = 0;

        if (!items || items.length === 0) {
            return null
        }

        items.forEach(element => {
            totalWeight += element.Weight;
        });

        if (totalWeight > 0) {
            let n: number = totalWeight - 1;
            let randVal: number = 1 + + Math.round(Math.random() * n)
            for (let index = 0; index < items.length; index++) {
                const element = items[index];
                if (randVal <= element.Weight) {
                    return element
                } else {
                    randVal -= element.Weight;
                }
            }
        }
    }

    public static formatNumberWithUnitGame(num: number) {
        if (num < 1000) {
            return num.toFixed(2);
        } else if (num < 1000000) {
            return (num / 1000).toFixed(2) + 'k';
        } else if (num < 1000000000) {
            return (num / 1000000).toFixed(2) + 'M';
        } else {
            return (num / 1000000000).toFixed(2) + 'B';
        }
    }

    public static formatNumberWithUnitResult(num: number) {
        if (num < 10000) {
            return num.toFixed(2);
        } else if (num < 1000000) {
            return (num / 1000).toFixed(2) + 'W';
        } else if (num < 1000000000) {
            return (num / 1000000).toFixed(2) + 'M';
        } else {
            return (num / 1000000000).toFixed(2) + 'B';
        }
    }
}
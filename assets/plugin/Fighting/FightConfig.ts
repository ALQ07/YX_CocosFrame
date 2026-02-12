
import { ConstantList } from "../GAS/GASGen/GConstantLib";

export default class FightConfig {
    static frameRate = 20;                                  //帧率
    public static dt = 1 / this.frameRate / 2;              //每帧间隔时间
    public static width = 1080;                             //地图宽度
    public static height = 1920;                            //地图高度
    public static usePeer = false;                          //是否使用peer通道协议
    public static maxRestoreFrames = 600;                   //最大恢复帧数
    public static speed = 1;                                //游戏速度
    public static maxSpeed = 1.5;                             //最大游戏速度
    public static Left = -540;                              //左边界
    public static Right = 540;                              //右边界
    public static Top = 960;                                //上边界
    public static Bottom = -680;                            //下边界
    public static playerNormalPos = { x: 0, y: -850 };      //玩家默认位置
    public static corePos = { x: 0, y: 120 };              //核心相对位置
    public static player1Pos = { x: -150, y: -850 };        //玩家1位置
    public static player2Pos = { x: 150, y: -850 };         //玩家2位置
    public static playerSize = { width: 30, height: 200 };  //玩家大小
    public static coreSize = { width: 30, height: 30 };     //核心大小
    public static shootPos = { x: 0, y: 100 };              //枪口相对位置
    public static backVelocity = 160;                       //默认后退速度
    public static maxBackTime = 0.5;                        //最大后退时间
    public static fireLineDefault = -1200;                  //交火线默认位置
    public static fireLineEnd = -560;                       //交火线终点位置
    public static fireLineSpeed = 400;                      //交火线速度
    public static soliderSpeed = 60;                       //小兵速度
    public static soliderSpace = ConstantList[74].Value1;  //小兵行间隔
    public static rowUnitNum = 14;                          //行单位数量
    public static isTest = false;                           //是否测试 
    public static isShoot = true                               //是否开枪
}

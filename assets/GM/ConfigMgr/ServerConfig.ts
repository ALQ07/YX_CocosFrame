import { eChannel } from "../SDKMgr/SDKDefine";

const ServerConfig: { [key: string]: string } = {};

ServerConfig[eChannel.guest] = 'wss://cn-knight-wss.atm.run:443/xyzw/1';
ServerConfig[eChannel.micro] = 'wss://cn-knight-wss.atm.run:443/xyzw/1';
ServerConfig[eChannel.qqgame] = 'wss://cn-knight-wss.atm.run:443/xyzw/1';
ServerConfig[eChannel.ttgame] = 'wss://cn-knight-wss.atm.run:443/xyzw/1';
ServerConfig[`${eChannel.wxgame}-develop`] = 'wss://cn-knight-wss.atm.run:443/xyzw/3';
ServerConfig[`${eChannel.wxgame}-trial`] = 'wss://cn-knight-wss.atm.run:443/xyzw/3';
ServerConfig[`${eChannel.wxgame}-release`] = 'wss://cn-knight-wss.atm.run:443/xyzw/2';
ServerConfig[eChannel.zfbgame] = 'wss://cn-knight-wss.atm.run:443/xyzw/1';
ServerConfig[eChannel.web1] = 'wss://cn-knight-wss.atm.run:443/xyzw/4';

export default ServerConfig;
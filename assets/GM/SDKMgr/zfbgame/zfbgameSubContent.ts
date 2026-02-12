import { ISubContent } from "../SDKDefine";

const zfb = window["my"];
export class ZFBgameSubContent implements ISubContent {


  PostMessage(data: { command: string, shareticket?: string, openid: string }) {
    return window["platform"].openDataContext.postMessage(data);
  }


  constructor() {

  }
}
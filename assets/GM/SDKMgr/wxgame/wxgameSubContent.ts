import { ISubContent } from "../SDKDefine";

const wx = window["wx"]
export class wxgameSubContent implements ISubContent {


    PostMessage(data: { command: string, shareticket?: string, openid: string }) {
        return wx.getOpenDataContext().postMessage(data);
    }


    constructor() {

    }
}
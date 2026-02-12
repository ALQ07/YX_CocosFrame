import { ISubContent } from "../SDKDefine";

export class guestSubContent implements ISubContent {
    PostMessage(data: any): void {
        throw new Error("Method not implemented.");
    }

}
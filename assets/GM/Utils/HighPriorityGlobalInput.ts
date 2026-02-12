import { EventTouch, Input } from "cc";
import { Event, EventTarget, input } from "cc";
import GM from "../../GM/GM";

export default class HighPriorityGlobalInput extends EventTarget implements IEventDispatcher {

    constructor(priority = 999) {
        super();
        this.priority = priority;
        input['_registerEventDispatcher'](this);
    }

    readonly priority: number;

    dispatchEvent(event: EventTouch): boolean {
        this.emit(event.type, event);
        if (event.type == Input.EventType.TOUCH_START) {
            // GM.GuideMgr.stopInteractCheck();
            // GM.GuideMgr.startInteractCheck();
        }
        return true;
    }
}

interface IEventDispatcher {
    readonly priority: number;
    dispatchEvent(event: Event): boolean;
}

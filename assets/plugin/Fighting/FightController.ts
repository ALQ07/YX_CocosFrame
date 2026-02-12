// import { UIRoleInvite } from "../../script/modules/Home/UIRoleInvite";
import { FightEventList } from "../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../FightMgr/FightEventMgr/FightEventMgr";
import FightConfig from "./FightConfig";
import Fighting from "./Fighting";
import Peer from "./Peer";

export default class FightController {
    private static _instance: FightController = null;
    private room: Colyseus.Room = null;
    private roomID: string = '';
    private friendRoomID: string = '';
    private haveIp: string = '';
    private client: Colyseus.Client = null;
    private clientId: string = '';
    private _frameIndex: number = 0;
    private frameList: any = [];
    private _peerInstance: Peer = null;
    private cmd: { [key: string]: any } = { empty: 1 };
    private _isRestore: boolean = true;
    private needFixFrameIndex: boolean = false;
    private keyFrame: number = 1;
    private frameTime: number = 0;
    private _pingTimer: NodeJS.Timer;
    public pingTime = 0;

    public static get Instance(): FightController {
        if (this._instance == null) {
            this._instance = new FightController();
        }
        return this._instance;
    }

    public get peerInstance(): Peer {
        return this._peerInstance;
    }

    public get frameIndex(): number {
        return this._frameIndex;
    }

    public get isRestore(): boolean {
        return this._isRestore;
    }

    init(host: string, roomId: string, ip: string) {
        this.friendRoomID = roomId;
        this.haveIp = ip;
        if (this.haveIp && this.haveIp != '') {
            //存在ip
            host = "wss://" + this.haveIp;
        }
        this.connect(host);
        this._pingTimer = setInterval(() => {
            this.pingTime = Date.now();
            this.sendData('ping', 1);
        }, 500);
    }

    disconnect() {
        if (this.client) {
            if (this.room) {
                this.room.leave();
                this.room = null;
            }

            this.client.close(this.client.id);
            this.client = null;
        }
    }
    connect(host: string) {
        return new Promise<any>((resolve, reject) => {
            if (this.client) {
                resolve(null);
                return;
            }

            this.client = new Colyseus.Client(host, {
                session: this.clientId,
            })

            this.client.onOpen.add(() => {
                if (this.room == null) {
                    this.joinRoom();
                } else {
                    this.rejoinRoom();
                }
                resolve(null);
            })

            this.client.onClose.add(() => {
                FightEventMgr.Instance.Emit(FightEventList.SOCKET_CLOST);
            })

            this.client.onError.add((e: string) => {
                if (typeof (e) == 'string') {
                    if (e.startsWith('Failed to join invalid room')) {
                        this.roomID = '';
                    }
                }
                FightEventMgr.Instance.Emit(FightEventList.SOCKET_ERROR, e);
            })
        })
    }
    joinRoom() {
        console.log('joinRoom');
        let roomName = 'lockstep';
        let i = this._frameIndex;
        if (this.frameList.length > 0) {
            i = this.frameList[this.frameList.length - 1][0];
        }
        // if (UIRoleInvite._instance.roomId) {
        //     //有队友发来的roomId
        //     roomName = UIRoleInvite._instance.roomId;
        // }
        if (this.friendRoomID && this.friendRoomID != '') {
            //有队友发来的roomId
            roomName = this.friendRoomID;
        }
        const room = this.client.join(roomName, {
            retryTimes: 10,
            frameIndex: i,
            wrtc: FightConfig.usePeer && Peer && Peer.WEBRTC_SUPPORT ? 1 : 0,
        });

        if (room) {
            this.addListeners(room);
        }
    }
    rejoinRoom() {
        console.log('rejoinRoom');
        const room = this.client.rejoin(this.roomID, this.clientId);

        if (room) {
            this.addListeners(room);
        }
    }
    createRoom() {
        let roomName = 'lockstep';
        const room = this.client.join(roomName, {
            retryTimes: 10,
            frameIndex: 0,
            wrtc: FightConfig.usePeer && Peer && Peer.WEBRTC_SUPPORT ? 1 : 0,
            session: this.clientId,
        })

        if (room) {
            this.addListeners(room);
        }

    }
    addListeners(room: Colyseus.Room) {
        if (this.room) {
            this.room.leave();
            this.room = null;
        }
        room.onJoin.add(() => {
            if (this.roomID != '' && room.id != this.roomID) {
                // location.reload();
                this._frameIndex = 0;
            }
            // if (UIRoleInvite._instance.teamUid) {
            //需要向队友发送开启
            // GM.Network.SendMsg(11724, { objuid: UIRoleInvite._instance.teamUid, roomId: room.id, ip: FightConfig.Ip, levelId: UIRoleInvite._instance.levelId }, () => { }, UIRoleInvite._instance);
            // }
            FightEventMgr.Instance.Emit(FightEventList.SEND_FRIEND, { roomId: room.id, ip: this.haveIp });
            this.room = room;
            this.roomID = room.id;
            this.clientId = room.sessionId;

            FightEventMgr.Instance.Emit(FightEventList.SOCKET_JOIN_ROOM, this.clientId);
        })
        room.onMessage.add((message: any) => {
            this.onFrame(message);
        });
        room.onLeave.add(() => {
            // this.room = null;
            FightEventMgr.Instance.Emit(FightEventList.SOCKET_LEAVE_ROOM, this.clientId);
            console.log('leave room');
        })
        room.onError.add((e: any) => {
            // // this.room = null
            // // game.emit('GameEvent',{socketError:e})
        })
    }
    sendData(key: any, data = {}) {
        if (this.room == null) return;
        this.room.send([key, data]);
    }
    sendFrameData(key: any, data = {}) {
        delete this.cmd.empty;
        this.cmd[key] = data;
    }
    onPeer(signal: any) {
        if (this._peerInstance == null) {
            const p = new Peer({
                trickle: true,
                config: {
                    iceServers: [
                        { urls: 'stun:stun1.l.google.com:19302' },
                        { urls: 'stun:stun2.l.google.com:19302' },
                        { urls: 'stun:stun3.l.google.com:19302' },
                        { urls: 'stun:stun4.l.google.com:19302' },
                        { url: 'stun:stun.services.mozilla.com', urls: 'stun:stun.services.mozilla.com' },
                        { urls: 'stun:global.stun.twilio.com:3478?transport=udp' }
                    ]
                }
            });
            FightEventMgr.Instance.Listen([
                FightEventList.PEER_CLOSE,
                FightEventList.PEER_CONNECT,
                FightEventList.PEER_MESSAGE,
                FightEventList.PEER_SIGNAL], (key: string, data: any) => {
                    if (key === FightEventList.PEER_SIGNAL) {
                        this.room.send(['p', data]);
                    }
                    if (key === FightEventList.PEER_CONNECT) {
                        console.log('peer connect');
                    }
                    if (key === FightEventList.PEER_MESSAGE) {
                        this.onFrame(data)
                    }
                    if (key === FightEventList.PEER_CLOSE) {
                        this._peerInstance = null;
                        console.log('peer close');
                        this.room.send(['p']);
                    }
                });

            this._peerInstance = p;
        }

        this._peerInstance.signal(signal);
    }
    onRestoreFrame(idx: number, data: any[]) {
        this.needFixFrameIndex = false;
        let i = this._frameIndex + 1;
        if (this.frameList.length > 0) {
            i = this.frameList[this.frameList.length - 1][0] + 1;
        }
        console.log('restore', i, idx);

        if (i == 1) {
            this.frameList = [];
        }
        while (i <= idx) {
            let frameData = [];
            if (data.length > 0 && data[0].frameIndex == i) {
                frameData = data.shift().data;
            }
            this.frameList.push([i, frameData]);
            i++;
        }

        this._isRestore = this.frameList.length > 0;
        // game.emit('GameEvent', {
        //     restore: this._isRestore
        // })
        FightEventMgr.Instance.Emit(FightEventList.FIGHT_EVENT, { restore: this._isRestore });
    }
    onFrame(message: any[]) {
        if (message[0] == 'f') {
            this.frameList.push([message[1], message[2]]);
        } else if (message[0] == 'r') {
            this.onRestoreFrame(message[1], message[2]);
        } else if (message[0] == 'p') {
            this.onPeer(message[1]);
        } else {
            // console.log(message)
            // game.emit('GameEvent', message)
            FightEventMgr.Instance.Emit(FightEventList.FIGHT_EVENT, message);
        }
    }
    onUpdate(idx: number, data: any[]) {
        if (idx != this._frameIndex + 1) {
            console.error('miss frame', this._frameIndex, idx);
            if (!this.needFixFrameIndex) {
                this.frameList = [];
                this.needFixFrameIndex = true;
                this.room.send(['r', this._frameIndex]);
            }
            return;
        }

        this._frameIndex = idx;

        data.map(v => {
            for (const key of ['init', 'initPlayer', 'add']) {
                if (v.message[key] != undefined) {
                    // this.gameScene.onFrameEvent(key, v.message[key])
                    FightEventMgr.Instance.Emit(FightEventList.FIGHT_EVENT, [key, v.message[key]]);
                }
            }
        })
        Fighting.Instance.updateFrame(FightConfig.dt);
    }

    update(dt: number) {
        this.frameTime += dt;
        if (this.frameList.length > 1 || this.frameTime > FightConfig.dt || this._isRestore) {
            this.frameTime = Math.max(this.frameTime - FightConfig.dt, 0);
            let max = Math.ceil(this.frameList.length / 2);
            if (this._isRestore) {
                max = Math.min(max, FightConfig.maxRestoreFrames);
            }

            for (let i = 0; i < max; i++) {
                if (this.keyFrame && this.frameList.length > 0) {
                    let data = this.frameList.shift();
                    this.keyFrame = 0;
                    this.onUpdate(data[0], data[1]);
                } else if (!this.keyFrame) {
                    this.keyFrame = 1;
                    Fighting.Instance.updateFrame(FightConfig.dt);
                    if (this._isRestore && this.frameList.length == 0) {
                        break;
                    }
                }
            }
            if (this._isRestore && this.frameList.length == 0 && this.room) {
                this._isRestore = false;
                // game.emit('GameEvent', {
                //     restore: 0
                // })
                FightEventMgr.Instance.Emit(FightEventList.FIGHT_EVENT, { restore: 0 });
                console.log('restore ok');
            }
        }

        if (!this.cmd.empty && !this._isRestore) {
            if (this.room) {
                if (this._peerInstance && this._peerInstance.isOpen) {
                    this._peerInstance.send(['cmd', this.cmd]);
                } else {
                    this.room.send(['cmd', this.cmd]);
                }
            }
            this.cmd = {
                empty: 1
            }
        }
    }

    destroy() {
        this.room.leave();
        FightController._instance = null;
        this.room = null;
        this.roomID = '';
        this.friendRoomID = '';
        this.haveIp = '';
        this.client = null;
        this.clientId = '';
        this._frameIndex = 0;
        this.frameList = [];
        this._peerInstance = null;
        this.cmd = { empty: 1 };
        this._isRestore = true;
        this.needFixFrameIndex = false;
        this.keyFrame = 1;
        this.frameTime = 0;
        this.pingTime = 0;
        clearInterval(this._pingTimer);
        this._pingTimer = null;
        FightEventMgr.Instance.Emit(FightEventList.SOCK_RET);
    }
}
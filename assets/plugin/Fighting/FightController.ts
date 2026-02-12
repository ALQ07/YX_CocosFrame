import { FightEventList } from "../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../FightMgr/FightEventMgr/FightEventMgr";
import Colyseus from '../libs/colyseus.js';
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
  private _pingTimer: NodeJS.Timeout;
  public pingTime = 0;
  private reconnectionToken = '';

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

  init() {
    this.friendRoomID = Fighting.Instance.onlineParams.roomId;
    this.haveIp = Fighting.Instance.onlineParams.ip;
    let host = Fighting.Instance.onlineParams.fightServer;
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
        this.room.removeAllListeners();
        this.room.leave(true);
        this.room = null;
      }
      this.clientId = '';
      this.client = null;
    }
  }
  connect(host: string) {
    this.client = new Colyseus.Client(host);
    if (this.room == null) {
      if (Fighting.Instance.ownerId == Fighting.Instance.playerId) {
        this.createRoom();
      } else {
        this.joinRoom();
      }
    }
  }
  joinRoom() {
    console.log('joinRoom');
    this.client.joinById(this.friendRoomID).then((room) => {
      this.reconnectionToken = room.reconnectionToken;
      this.addListeners(room);
    });
  }
  rejoinRoom() {
    console.log('rejoinRoom');
    this.client.reconnect(this.reconnectionToken).then((room) => {
      this.reconnectionToken = room.reconnectionToken;
      this.addListeners(room);
    }).catch((e) => {
      console.log(`rejoinRoom error with token【${this.reconnectionToken}】`, e);
      setTimeout(() => this.rejoinRoom(), 3000);
    });
  }
  createRoom() {
    let roomName = 'lockstep';
    this.client.create(roomName).then((room) => {
      FightEventMgr.Instance.Emit(FightEventList.SEND_FRIEND, { seed: Fighting.Instance.seed, roomId: room.roomId, ip: this.haveIp });
      this.reconnectionToken = room.reconnectionToken;
      this.addListeners(room);
    }).catch((e) => {
      console.log(`createRoom error`, e);
    });
  }
  addListeners(room: Colyseus.Room) {
    if (!this.room) {
      this._frameIndex = 0;
    } else {
      this.room.removeAllListeners();
    }
    this.room = room;
    this.roomID = room.roomId;
    this.clientId = room.sessionId;

    FightEventMgr.Instance.Emit(FightEventList.SOCKET_JOIN_ROOM, this.clientId);
    room.onMessage('action', (message: any) => {
      this.onFrame(message);
    });
    room.onLeave((code) => {
      console.log(`leave room with code ${code}`);
      FightEventMgr.Instance.Emit(FightEventList.SOCKET_LEAVE_ROOM, this.clientId);
      if (code !== 1000) {
        this.rejoinRoom();
      }
    })
    room.onError((e: any) => {
      // // this.room = null
      // // game.emit('GameEvent',{socketError:e})
    })
  }
  sendData(key: any, data = {}) {
    if (this.room == null) return;
    this.room.send('action', [key, data]);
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
            this.room.send('action', ['p', data]);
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
            this.room.send('action', ['p']);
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
        this.room.send('action', ['r', this._frameIndex]);
      }
      return;
    }

    this._frameIndex = idx;

    data.map(v => {
      for (const key of ['initPlayer', 'add', 'focus']) {
        if (v.message[key] != undefined) {
          // this.gameScene.onFrameEvent(key, v.message[key])
          FightEventMgr.Instance.Emit(FightEventList.FIGHT_EVENT, [key, v.message[key]]);
        }
      }
    })
    // console.log(`frame1: ${this._frameIndex}`);
    Fighting.Instance.updateFrame(FightConfig.dt);
  }

  update(dt: number) {
    this.frameTime += dt;
    if (this.frameList.length > 1 || this.frameTime >= FightConfig.dt || this._isRestore) {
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
          // console.log(`frame2: ${this._frameIndex}`);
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
          this.room.send('action', ['cmd', this.cmd]);
        }
      }
      this.cmd = {
        empty: 1
      }
    }
  }

  destroy() {
    this.disconnect();
    this.friendRoomID = '';
    this.haveIp = '';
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
/**
 * 网络数据，客户端服务器收发协议的数据，数据为小端
 * 数据包组成为6部分：|--a--|--b--|--c--|--d...--|
 *              a:协议序列号ID 4字节
 *              b:协议号，4字节
 *              c:整个包的长度（包括包头），4字节
 *              d:protobuf格式数据序列化后的数据，任意字节
 * 
 */
export class NetData {
  private static gSid: number = 0;//协议序列号ID

  private _sid: number = 0;
  private _proto: number = 0;//协议id 4字节
  private _len: number = 0;//长度  整个包（包括包头）的长度 4字节
  private _pbMsg: Uint8Array = null;//protobuf包体

  public get proto(): number { return this._proto }
  public get len(): number { return this._len }
  public get pbMsg(): Uint8Array { return this._pbMsg }

  // private static headLen = 4 + 4 + 4;
  private static headLen = 4 + 4;

  constructor(proto: number, pbmsg: Uint8Array) {


    this._proto = proto;
    this._pbMsg = pbmsg ? pbmsg : new Uint8Array(0);
    this._len = NetData.headLen + this._pbMsg.length;
  }


  public static CreateFromPackage(netPackage: ArrayBuffer): NetData {
    const view = new DataView(netPackage);

    let offset = 0;
    // const sid: number = view.getUint32(offset, true);
    // const proto: number = view.getUint32(offset += 4, true);
    const proto: number = view.getUint32(offset, true);
    const len: number = view.getUint32(offset += 4, true);
    const pbMsg: Uint8Array = new Uint8Array(netPackage, offset += 4);

    return new NetData(proto, pbMsg);
  }

  /**
   * 只有头部信息的空包
   */
  public OnlyHead() {
    return NetData.headLen == this._len;
  }

  public Pack(): ArrayBuffer {

    this._sid = NetData.gSid++;
    //console.log("--------" + this._sid);

    let buffer = new ArrayBuffer(this._len), view = new DataView(buffer)
    let offset = 0;
    // view.setUint32(offset, this._sid, true);
    view.setUint32(offset, this._proto, true);
    view.setUint32(offset += 4, this._len, true);
    offset += 4;
    this._pbMsg.forEach(element => view.setUint8(offset++, element));

    return buffer;
  }

}

export interface IRandom {
  // _callLog: string[];
  _seed: number;
  _s0: number;
  _s1: number;
  _s2: number;
  _c: number;
  _frac: number;
  getSeed(): number;
  setSeed(seed: number): IRandom;
  getUniform(): number;
  getUniformInt(lowerBound: number, upperBound: number): number;
  getNormal(mean?: number, stddev?: number): number;
  getPercentage(): number;
  getWeightedValue(data: { [x: string]: number }): string;
  getState(): [number, number, number, number];
  setState(state: [number, number, number, number]): IRandom;
  clone(): IRandom;
}

const Random: IRandom = {
  getSeed: function () {
    return this._seed;
  },
  setSeed: function (seed: number) {
    // 处理异常种子
    if (isNaN(seed) || !isFinite(seed) || seed === 0) {
      seed = Date.now(); // 使用时间戳作为备选种子
    }
    seed = Math.abs(seed); // 确保非负
    this._seed = seed;
    this._s0 = (seed >>> 0) * this._frac;
    seed = (seed * 69069 + 1) >>> 0;
    this._s1 = seed * this._frac;
    seed = (seed * 69069 + 1) >>> 0;
    this._s2 = seed * this._frac;
    this._c = 1;
    // console.log(this._callLog);
    // this._callLog = [];
    return this;
  },
  getUniform: function () {
    var t = 2091638 * this._s0 + this._c * this._frac;
    this._s0 = this._s1;
    this._s1 = this._s2;
    this._c = t | 0;
    this._s2 = t - this._c;
    // const stack = new Error().stack;
    // let call = '';
    // if (stack) {
    //   // 解析栈信息（不同浏览器/环境格式可能不同）
    //   const stackLines = stack.split('\n');
    //   // 第2行通常是直接调用者，第3行是上层调用者
    //   const callerLine = stackLines.slice(1).map(item => {
    //     const match = item.match(/at (.*?) \((.*?):(\d+):(\d+)\)/);
    //     if (!match) {
    //       return '';
    //     }
    //     return match[1];
    //   });
    //   call = callerLine.filter(item => item != '').join(',');
    // }
    // this._callLog.push(`method: getUniform, result: ${this._s2}, call: ${call}`);
    return this._s2;
  },
  getUniformInt: function (lowerBound: number, upperBound: number) {
    if (lowerBound == upperBound) return lowerBound;
    var max = Math.max(lowerBound, upperBound);
    var min = Math.min(lowerBound, upperBound);
    let result = Math.floor(this.getUniform() * (max - min + 1)) + min;
    return result;
  },
  getNormal: function (mean: any, stddev: any) {
    do {
      var u = 2 * this.getUniform() - 1;
      var v = 2 * this.getUniform() - 1;
      var r = u * u + v * v;
    } while (r > 1 || r == 0);
    var gauss = u * Math.sqrt(-2 * Math.log(r) / r);
    return (mean || 0) + gauss * (stddev || 1);
  },
  getPercentage: function () {
    return 1 + Math.floor(this.getUniform() * 100);
  },
  getWeightedValue: function (data: { [x: string]: number; }) {
    var total = 0;
    for (var id in data) {
      total += data[id];
    }
    var random = this.getUniform() * total;
    var part = 0;
    for (var id in data) {
      part += data[id];
      if (random < part) { return id; }
    }
    return id;
  },
  getState: function () {
    return [this._s0, this._s1, this._s2, this._c];
  },
  setState: function (state: any[]) {
    this._s0 = state[0];
    this._s1 = state[1];
    this._s2 = state[2];
    this._c = state[3];
    return this;
  },
  clone: function () {
    var clone = Object.create(this);
    clone.setState(this.getState());
    return clone;
  },
  // _callLog: [],
  _seed: 1,
  _s0: 0,
  _s1: 0,
  _s2: 0,
  _c: 0,
  _frac: 2.3283064365386963e-10
};
const PI = Math.PI
interface ITrigfill {
  sin(x: number): number;
  cos(x: number): number;
  tan(x: number): number;
  acos(x: number): number;
  asin(x: number): number;
  atan(x: number): number;
  atan2(y: number, x: number): number;
  modp(a: number, b: number): number;
  modn(a: number, b: number): number;
  setmaths(): void;
  version(): string;
}

const trigfill = function (): ITrigfill {
  var pi = PI, tau = pi * 2, hpi = pi / 2, qpi = pi / 4
    , spi = pi / 6, epi = pi / 8, sq3 = 1.7320508075688772
  function version() { return "0.9.5" }
  function modp(a: number, b: number) {
    return a - Math.floor(a / b) * b
  }
  function modn(a: number, b: number) {
    return a - Math.floor(a / b + 0.5) * b
  }
  function cos(x: number) {
    x = x - Math.floor(x / tau) * tau
    if (x > pi) x = tau - x
    if (x >= hpi) { var pol = -1; x = pi - x } else { pol = 1 }
    if (x > qpi) return pol * sintay(hpi - x)
    return pol * costay(x)
  }
  function sin(x: number) {
    x = x - Math.floor(x / tau) * tau
    if (x > pi) { var pol = -1; x -= pi } else { pol = 1 }
    if (x >= hpi) x = pi - x
    if (x > qpi) return pol * costay(hpi - x)
    return pol * sintay(x)
  }
  var f24 = 100000 / 2399999, f720 = 100000 / 71998376, f40k = 1000 / 40578583
  function costay(x: number) {
    var x2 = x * x, x4 = x2 * x2
    return 1 - x2 * 0.5 + x4 * f24 - x4 * x2 * f720 + x4 * x4 * f40k
  }
  var fh6 = 100000000 / 600000005, f120 = 1 / 120, f5k = 1000 / 5039680, f362k = 10 / 3628880
  function sintay(x: number) {
    var x3 = x * x * x, x6 = x3 * x3
    return x - x3 * fh6 + x3 * x * x * f120 - x6 * x * f5k + x6 * x3 * f362k
  }
  var ff3 = 100000000000 / 299999999177
    , ff5 = 10000000 / 50000082
    , ff7 = 100000 / 700011, ff9 = 10000 / 90019, ff11 = 1000 / 11768
  function atan(x: number) {
    var pos = 1, mut = false, mut2 = false
    if (x < 0) { pos = -1, x = -x }
    if (x > 1) { x = 1 / x, mut = true }
    if (x > 0.26794919) {
      x = (sq3 * x - 1) / (sq3 + x)
      mut2 = true
    }
    var x2 = x * x, x4 = x2 * x2, x9 = x4 * x4 * x
    x = x - x * x2 * ff3 + x4 * x * ff5 - x4 * x2 * x * ff7 + x9 * ff9 - x9 * x2 * ff11
    if (mut2) x += spi
    if (mut) x = hpi - x
    return x * pos
  }
  function atan2(y: number, x: number) {
    if (x === 0) {
      if (y === 0) return 0
      if (y < 0) return -hpi; else return hpi
    }
    var r = atan(y / x)
    if (x > 0) return r
    if (y < 0) r -= pi; else r += pi
    return r - Math.floor(r / tau + 0.5) * tau
  }
  var fg3 = 1000000000 / 2999999887, f15 = 200000000 / 1500000678
    , f315 = 170000 / 3150457, f2k = 6200 / 282874, f155k = 1382 / 146286
  function tan(x: number) {
    var pos = 1, mut = false, mut2 = false
    x = modp(x, pi) * 0.99999999999999993
    if (x > hpi) x = pi - x, pos = -1
    if (x > qpi) x = hpi - x, mut = true
    if (x > epi) x = x * 0.5, mut2 = true
    var x2 = x * x, x4 = x2 * x2, x9 = x4 * x4 * x
    x = x + x * x2 * fg3 + x4 * x * f15 + x4 * x2 * x * f315 + x9 * f2k + x9 * x2 * f155k
    if (mut2) x = 2 * x / (1 - x * x)
    if (mut) x = 1 / x
    return x * pos
  }
  function acos(x: number) {
    if (x == -1) return PI
    return modp(atan(Math.sqrt(1 - x * x) / x), PI)
  }
  function asin(x: number) { return atan(x / Math.sqrt(1 - x * x)) }
  function setmaths() {
    Math.sin = sin, Math.cos = cos, Math.tan = tan
      , Math.acos = acos, Math.asin = asin, Math.atan = atan, Math.atan2 = atan2
  }
  return {
    sin: sin, cos: cos, tan: tan
    , acos: acos, asin: asin, atan: atan, atan2: atan2
    , modp: modp, modn: modn
    , setmaths: setmaths
    , version: version
  }
}

const Trigfill = trigfill();
Trigfill.setmaths();

interface IBezier {
  getPoint(A: { x: number; y: number }, B: { x: number; y: number }, C: { x: number; y: number }, D: { x: number; y: number }, S: number): { x: number; y: number };
}

const bezier = function (): IBezier {
  function bezierPoint(t: number, A: { x: number, y: number }, B: { x: number, y: number }, C: { x: number, y: number }, D: { x: number, y: number }) {
    const x = Math.pow(1 - t, 3) * A.x +
      3 * Math.pow(1 - t, 2) * t * B.x +
      3 * (1 - t) * Math.pow(t, 2) * C.x +
      Math.pow(t, 3) * D.x;

    const y = Math.pow(1 - t, 3) * A.y +
      3 * Math.pow(1 - t, 2) * t * B.y +
      3 * (1 - t) * Math.pow(t, 2) * C.y +
      Math.pow(t, 3) * D.y;

    return { x, y };
  }

  function bezierLength(A: { x: number, y: number }, B: { x: number, y: number }, C: { x: number, y: number }, D: { x: number, y: number }, steps = 100) {
    let length = 0;
    let previousPoint = A;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const currentPoint = bezierPoint(t, A, B, C, D);
      length += Math.sqrt(Math.pow(currentPoint.x - previousPoint.x, 2) + Math.pow(currentPoint.y - previousPoint.y, 2));
      previousPoint = currentPoint;
    }

    return length;
  }

  function pointOnBezier(A, B, C, D, S) {
    const totalLength = bezierLength(A, B, C, D);
    if (S > totalLength) {
      throw new Error("S exceeds the total length of the curve.");
    }

    let accumulatedLength = 0;
    let previousPoint = A;

    for (let i = 1; i <= 100; i++) {
      const t = i / 100;
      const currentPoint = bezierPoint(t, A, B, C, D);
      const segmentLength = Math.sqrt(Math.pow(currentPoint.x - previousPoint.x, 2) + Math.pow(currentPoint.y - previousPoint.y, 2));

      if (accumulatedLength + segmentLength >= S) {
        const remainingLength = S - accumulatedLength;
        const ratio = remainingLength / segmentLength;
        return {
          x: previousPoint.x + (currentPoint.x - previousPoint.x) * ratio,
          y: previousPoint.y + (currentPoint.y - previousPoint.y) * ratio
        };
      }

      accumulatedLength += segmentLength;
      previousPoint = currentPoint;
    }

    return D; // 如果 S 等于总长度，返回 D
  }

  return {
    getPoint: pointOnBezier
  }
}
const Bezier = bezier();

export {
  Bezier, Random,
  Trigfill
};


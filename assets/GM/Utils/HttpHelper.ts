export class HttpHelper {

    // public static Http(url: string, body: string, cb: (error: string | undefined, data: string) => void) {
    //     const data = JSON.parse(body || "{}");
    //     url += "?";
    //     Object.keys(data).forEach((key) => {
    //         url += key + "=" + data[key] + "&";
    //     });

    //     let xhr = new XMLHttpRequest();
    //     xhr.onreadystatechange = function () {
    //         if (xhr.readyState == 4 && (xhr.status >= 200 && xhr.status < 400)) {
    //             var response = xhr.responseText;
    //             cb(undefined, response);
    //         }
    //     };
    //     xhr.onerror = () => cb('error', undefined);
    //     xhr.ontimeout = function () {
    //         cb("timeout", undefined);
    //     }
    //     xhr.open("GET", url, true);
    //     xhr.timeout = 5000;
    //     xhr.send(body);
    // }
    public static Http(method: 'GET' | 'POST', url: string, data: any = null, cb: (error: string | undefined, data: string) => void, headers = {}) {
        const xhr = new XMLHttpRequest();
        if (method === 'GET') {
            if (data) {
                const queryString = Object.keys(data)
                    .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(data[key]))
                    .join('&');
                url = url + '?' + queryString;
            }
        }

        xhr.open(method, url, true);
        // 设置请求头
        Object.keys(headers).forEach(key => {
            xhr.setRequestHeader(key, headers[key]);
        });

        xhr.onload = function () {
            if (this.status >= 200 && this.status < 300) {
                cb(undefined, xhr.responseText);
            } else {
                cb(this.statusText, null);
            }
        };

        xhr.onerror = function () {
            cb('error', undefined);
        };

        xhr.send(method === 'POST' && data ? JSON.stringify(data) : null);
    };

    public static HttpBinary(method: 'GET' | 'POST', url: string, data: any = null, cb: (error: string | undefined, data: ArrayBuffer) => void, headers = {}) {
        const xhr = new XMLHttpRequest();
        if (method === 'GET') {
            if (data) {
                const queryString = Object.keys(data)
                    .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(data[key]))
                    .join('&');
                url = url + '?' + queryString;
            }
        }

        xhr.open(method, url, true);
        xhr.responseType = 'arraybuffer';
        // 设置请求头
        Object.keys(headers).forEach(key => {
            xhr.setRequestHeader(key, headers[key]);
        });

        xhr.onload = function () {
            if (this.status >= 200 && this.status < 300) {
                cb(undefined, xhr.response);
            } else {
                cb(this.statusText, null);
            }
        };

        xhr.onerror = function () {
            cb('error', undefined);
        };

        xhr.send(method === 'POST' && data ? JSON.stringify(data) : null);
    };
}
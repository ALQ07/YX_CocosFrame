

const fs = require('fs');
const path = require('path');
const https = require('https');
const { URL } = require('url');

const exts = ['.jpg', '.png'];
const max = 5200000; // 5MB == 5242848.754299136


const extensions = ['.jpg', '.png']; // 要匹配的文件扩展名列表
const options = {
    method: 'POST',
    hostname: 'tinypng.com',
    path: '/backend/opt/shrink',
    headers: {
        rejectUnauthorized: false,
        'Postman-Token': Date.now(),
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent':
            'Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/56.0.2924.87 Safari/537.36'
    }
};

function findFilesSync(dir, extensionList) {
    let results = [];

    // 遍历目录中的文件和子目录
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.resolve(dir, file);

        // 如果是目录，则递归调用此函数
        if (fs.lstatSync(fullPath).isDirectory()) {
            results = results.concat(findFilesSync(fullPath, extensionList));
        } else {
            // 如果是文件，则检查扩展名是否匹配
            for (let ext of extensionList) {
                if (fullPath.endsWith(ext)) {
                    results.push(fullPath);
                    break;
                }
            }
        }
    });

    return results;
}

// 生成随机IP， 赋值给 X-Forwarded-For
function getRandomIP() {
    return Array.from(Array(4)).map(() => parseInt(Math.random() * 255)).join('.')
}

function fileUpdate(imgpath, obj, callback) {

    let options = new URL(obj.output.url);
    let req = https.request(options, res => {
        let body = '';
        res.setEncoding('binary');
        res.on('data', function (data) {
            body += data;
        });

        res.on('end', function () {
            console.log("imgpath:" + imgpath)
            fs.writeFile(imgpath, body, 'binary', err => {
                if (err){
                    callback(imgpath);
                    return console.error(err);
                }
                console.log(
                    `[${imgpath}] \n 压缩成功，原始大小-${obj.input.size}，压缩大小-${obj.output.size
                    }，优化比例-${obj.output.ratio}`
                );
                callback();
            });
        });
    });
    req.on('error', e => {
        console.error(e);
        callback(imgpath);
    });
    req.end();
}

function fileUpload(img, callback) {
    options.headers['X-Forwarded-For'] = getRandomIP();
    var req = https.request(options, function (res) {
        res.on('data', buf => {
            let obj = {};
            try {
                obj = JSON.parse(buf.toString());
            } catch (error) {
                console.error(error);
                obj.error = true;
                obj.message = error;
            }          
            if (obj.error) {
                console.log(`[${img}]：压缩失败！报错：${obj.message}`);
                callback(img);
            } else {
                fileUpdate(img, obj, callback);
            }
        });
    });

    req.write(fs.readFileSync(img), 'binary');
    req.on('error', e => {
        console.error(e);
        callback(img);
    });
    req.end();
}


const targetDir = "D:\\yx\\xyzw\\client\\assets"; // 替换为你要遍历的目录路径
// 使用示例：查找当前目录及其子目录下的所有.png和.jpg文件
const files = findFilesSync(targetDir, extensions);
console.log(files);
console.log(files.length);
let index = 0;

function MainLoop(index){
    fileUpload(files[index], function (img) {
        if(img)
        {
            files.push(img);//将压缩后的文件名添加到数组中
        }
        index++;
        if(index >= files.length)
        {
            console.log("压缩完成");
            return;
        }
        else{
            MainLoop(index);
        }
    });
}

MainLoop(index);



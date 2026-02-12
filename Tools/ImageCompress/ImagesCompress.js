const fs = require('fs');
const path = require('path');
const https = require('https');
const { URL } = require('url');
const crypto = require('crypto');
const exts = ['.jpg', '.png'];
const max = 5200000; // 5MB == 5242848.754299136
let num = 0;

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

function findFilesSync (dir, extensionList) {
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
function getRandomIP () {
  return Array.from(Array(4)).map(() => parseInt(Math.random() * 255)).join('.')
}

function fileUpdate (imgpath, obj, callback) {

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
        if (err) {
          callback(imgpath);
          return console.error(err);
        }
        num++;
        console.log(
          `[${imgpath}] \n 压缩成功(${num}/${files.length})，原始大小-${obj.input.size}，压缩大小-${obj.output.size}，优化比例-${obj.output.ratio}`
        );
        // 计算文件MD5
        const fileBuffer = fs.readFileSync(imgpath);
        const hash = crypto.createHash('md5').update(fileBuffer).digest('hex');
        // 更新done.txt中的记录
        let doneContent = '';
        if (fs.existsSync(doneFilePath)) {
          doneContent = fs.readFileSync(doneFilePath, 'utf-8');
          // 移除旧记录（如果有）
          doneContent = doneContent.split('\n').filter(line => {
            const [filePath] = line.split('|');
            return filePath !== imgpath;
          }).join('\n');
        }
        // 添加新记录
        fs.writeFileSync(doneFilePath, `${doneContent}\n${imgpath}|${hash}`, 'utf-8');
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

function fileUpload (img, callback) {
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

const targetDir = path.join(__dirname, '../../assets'); // 使用相对路径指向assets目录
const doneFilePath = path.join(__dirname, 'done.txt');

// 读取已完成的文件列表
let doneFiles = [];
try {
  if (fs.existsSync(doneFilePath)) {
    doneFiles = fs.readFileSync(doneFilePath, 'utf-8').split('\n').filter(Boolean);
  }
} catch (err) {
  console.error('读取done.txt文件失败:', err);
}

// 创建已处理文件MD5映射
const doneFileMap = new Map();
doneFiles.forEach(line => {
  const [filePath, md5] = line.split('|');
  if (filePath && md5) {
    doneFileMap.set(filePath, md5);
  }
});

// 查找所有匹配的文件并过滤已完成的
const allFiles = findFilesSync(targetDir, extensions);
const files = allFiles.filter(file => {
  if (!doneFileMap.has(file)) return true;

  // 检查MD5是否匹配
  const fileBuffer = fs.readFileSync(file);
  const currentMd5 = crypto.createHash('md5').update(fileBuffer).digest('hex');
  return currentMd5 !== doneFileMap.get(file);
});

function MainLoop (index) {
  if (files.length === 0) {
    console.log("没有需要压缩的图片！");
    return;
  }
  fileUpload(files[index], function (img) {
    if (img) {
      console.log(`[${img}]：再次尝试压缩`);//压缩失败再次尝试
    } else {
      index++;
    }
    if (index >= files.length) {
      console.log("压缩完成");
      return;
    }
    else {
      MainLoop(index);
    }
  });
}

MainLoop(0);

const fs = require('fs');
const path = require('path');

// 递归遍历目录，查找包含HTML文件的文件夹  
function findHtmlFolders(dirPath, foldersWithHtml) {
    const files = fs.readdirSync(dirPath);

    for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const stats = fs.statSync(fullPath);

        if (stats.isDirectory()) {
            // 递归检查子文件夹  
            findHtmlFolders(fullPath, foldersWithHtml);
        } else if (path.extname(fullPath) === '.html') {
            // 如果找到HTML文件，记录其所在文件夹  
            const folderName = path.basename(dirPath);
            if (!foldersWithHtml.includes(folderName)) {
                foldersWithHtml.push(folderName);
            }
        }
    }
}

// 主函数  
function main() {
    const foldersWithHtml = [];
    findHtmlFolders('D:\\www\\xyzwftp', foldersWithHtml);

    // 生成HTML内容  
    let htmlContent = `  
    <!DOCTYPE html>  
    <html lang="zh">  
    <head>  
      <meta charset="UTF-8">  
      <title>咸鱼</title>  
    </head>  
    <body>  
      <h1>从下面选择不同的分支版本来体验游戏</h1>  
      <ul>`;

    htmlContent += `<li><a href="../web1/index.html">线上版web1</a></li>`;

    let theNewestbranch = null;
    for (const folder of foldersWithHtml) {
        if (folder.startsWith("p20")) {
            if (!theNewestbranch || folder > theNewestbranch) {
                theNewestbranch = folder;
            }
            continue;
        }
        if (folder.startsWith("s20")) {
            htmlContent += `<li><a href="../${folder}/index.html">开发分支预览地址（${folder}）</a></li>`;
        }
    }
    if (theNewestbranch) {
        htmlContent += `<li><a href="../${theNewestbranch}/index.html">版本分支预览地址（${theNewestbranch}）</a></li>`;
    }

    htmlContent += `  
      </ul>  
    </body>  
    </html>`;

    // 将生成的HTML内容写入文件  
    fs.writeFileSync('D:\\www\\xyzwftp\\preview\\index.html', htmlContent);
    console.log('HTML file with folders containing HTML has been generated.');
}

// 执行主函数  
main();
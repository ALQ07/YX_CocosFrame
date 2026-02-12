const fs = require('fs');
const path = require('path');

function ProcessFile(file)
{

    // if(!/5905/.test(file)){
    //     return;
    // }
    const metafile = file + ".meta";
    const fileJson = JSON.parse(fs.readFileSync(metafile));
    fileJson.userData.compressSettings = {
        "useCompressTexture": true,
        "presetId": "transparent"
    };
    fs.writeFileSync(metafile, JSON.stringify(fileJson, null, 2));
}

function traverseDirectory(directoryPath) {
  fs.readdir(directoryPath, (err, files) => {
    if (err) {
      console.error(`Error reading directory ${directoryPath}: ${err}`);
      return;
    }

    files.forEach(file => {
      const filePath = path.join(directoryPath, file);
      fs.stat(filePath, (statErr, stats) => {
        if (statErr) {
          console.error(`Error stating ${filePath}: ${statErr}`);
          return;
        }

        if (stats.isFile() && path.extname(filePath) === '.png' || path.extname(filePath) === '.pac') {
            //console.log(filePath); // You can modify this line to process the file as needed
            ProcessFile(filePath);
        } else if (stats.isDirectory()) {
          traverseDirectory(filePath);
        }
      });
    });
  });
}

const targetDirectory = 'D:/yx/xyzw/client/assets/res'; // Replace this with the desired directory path
traverseDirectory(targetDirectory);
console.log("done");
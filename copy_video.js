const fs = require('fs');
const path = require('path');

const srcVideo = 'C:\\Users\\abhin\\.gemini\\antigravity\\brain\\f9f780e1-a800-4ddb-b02c-af0b4bdbd31d\\learnspark_full_demo_1773981723150.webp';
const destDir = 'd:\\edutech\\public';
const destVideo = path.join(destDir, 'demo.webp');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

fs.copyFileSync(srcVideo, destVideo);
console.log('Video copied successfully to', destVideo);

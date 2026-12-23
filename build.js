// Packs everything into one file, index.html.   node build.js
const fs = require('fs'), read = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), b64 = f => fs.readFileSync(__dirname + '/font/' + f).toString('base64');
const FONTS = [['Caprasimo', 400, 'caprasimo'], ['Nunito', 700, 'nunito-700'], ['Nunito', 900, 'nunito-900']].map(([n, w, f]) => `@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${b64(f + '.woff2')})}`).join('\n');
const put = { FONTS, ENGINE: read('src/table.js'), PAGE: read('src/draw.js') + read('src/sound.js') + read('src/page.js') };
fs.writeFileSync(__dirname + '/index.html', read('src/index.src.html').replace(/\/\*(FONTS|ENGINE|PAGE)\*\//g, (_, k) => put[k]));
console.log((fs.statSync(__dirname + '/index.html').size / 1024).toFixed(0) + ' KB');

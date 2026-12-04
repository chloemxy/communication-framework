// One frame per beat of PrismDemo, tiled into out/demo-stills/contact.png for a quick look.
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve('out/demo-stills'); fs.rmSync(dir, {recursive:true, force:true}); fs.mkdirSync(dir, {recursive:true});
const serveUrl = await bundle({entryPoint:path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id:'PrismDemo'});
const times = (process.argv[2] || '4,9.5,13.5,18.5,22.5,28,37,44,51,55,61,66.5,69.6,75,80,84,87').split(',').map(Number);
let i = 0;
for (const t of times) await renderStill({serveUrl, composition, frame:Math.round(t*30), output:path.join(dir, `s${String(i++).padStart(2,'0')}.png`)});
execFileSync('ffmpeg', ['-loglevel','error','-y','-i',path.join(dir,'s%02d.png'),'-vf',`scale=640:-1,tile=3x${Math.ceil(times.length/3)}:padding=8:color=white`,'-frames:v','1',path.join(dir,'contact.png')]);
console.log('done', times.length);

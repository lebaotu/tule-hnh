// Rebuild inline modules so index.html also runs under file://.
import {readFileSync, writeFileSync} from 'node:fs';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
let html = read('index.html');
function embed(name, start, end) {
  const left = html.indexOf(start) + start.length;
  const right = html.indexOf(end, left);
  if (left < start.length || right < left) throw Error(name);
  const code = read(name+'.mjs').replace(/^export /gm,'').replace(/^import .*;$/gm,'').trim();
  html = html.slice(0,left)+'\n'+code+'\n'+html.slice(right);
}
embed('draft','clearLocalDraft}=(()=>{','\nreturn {createDraft');
embed('word','const {docxBlob}=(()=>{','\nreturn {docxBlob');
embed('writer','// BEGIN writer','// END writer');
embed('compose','// BEGIN compose','// END compose');
writeFileSync(new URL('index.html', import.meta.url), html);

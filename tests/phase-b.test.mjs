import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
const output=await build({stdin:{contents:"export * from './src/app/shared/ui/date-utils'; export * from './src/app/shared/ui/ui.models';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false});
const {exactDate,EntityStatus,STATUS_TONES,TONE_ICONS}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
test('Lima keeps the previous calendar day at midnight UTC',()=>{
 assert.equal(exactDate('2026-11-06T02:00:00Z'),'05/11/2026 21:00');
 assert.equal(exactDate('2026-11-06T02:00:00Z',true),'05/11/2026');
});
test('Date-only input retains its Lima calendar day',()=>{assert.equal(exactDate('2026-11-06',true),'06/11/2026');});
test('Timezone conversion preserves leap dates and explicit offsets',()=>{
 assert.equal(exactDate('2024-03-01T04:59:00Z'),'29/02/2024 23:59');
 assert.equal(exactDate('2026-06-01T12:00:00+02:00'),'01/06/2026 05:00');
 assert.equal(exactDate('invalid'),'Fecha no disponible');
});
test('Every status has an explicit semantic tone and non-color icon',()=>{
 assert.equal(Object.keys(STATUS_TONES).length,Object.values(EntityStatus).length);
 for(const status of Object.values(EntityStatus))assert.ok(TONE_ICONS[STATUS_TONES[status]]);
 assert.notEqual(STATUS_TONES[EntityStatus.Development],STATUS_TONES[EntityStatus.Pending]);
});
async function files(dir){return(await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?files(dir+'/'+e.name):dir+'/'+e.name))).flat();}
test('Component selectors exist once, including the reused Phase A components',async()=>{
 const selectors=new Map();
 for(const path of (await files('src/app')).filter(p=>p.endsWith('.ts'))){const code=await readFile(path,'utf8');for(const match of code.matchAll(/@Component\(\{selector:\s*['"]([^'"]+)/g)){assert.ok(!selectors.has(match[1]),`${match[1]} duplicated in ${path}`);selectors.set(match[1],path);}}
 for(const name of ['status-badge','empty-state','drawer','confirm-dialog','data-table','hours-bar','balance-meter'])assert.ok(selectors.has('app-'+name));
});
test('Semantic text reaches WCAG AA against soft surfaces in light and dark',async()=>{
 const tokens=await readFile('src/tokens.css','utf8');const ui=await readFile('src/app/shared/ui/ui.css','utf8');
 const parse=text=>Object.fromEntries([...text.matchAll(/(--[\w-]+):([^;}]+)/g)].map(m=>[m[1],m[2].trim()]));
 const rgb=hex=>hex.length===4?[...hex.slice(1)].map(x=>parseInt(x+x,16)):hex.slice(1).match(/../g).map(x=>parseInt(x,16));
 const luminance=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 for(const dark of [false,true]){
  const vars={...parse(tokens.match(/:root\{([^}]+)/)[1]),...parse(ui.match(/:root\{([^}]+)/)[1]),...(dark?parse(tokens.match(/\[data-theme=dark\]\{([^}]+)/)[1]):{}),...(dark?parse(ui.match(/\[data-theme=dark\]\{([^}]+)/)[1]):{})};
  const resolve=value=>{if(value.startsWith('#'))return rgb(value);if(value.startsWith('var('))return resolve(vars[value.slice(4,-1)]);const match=value.match(/color-mix\(in srgb,var\((--[^)]+)\) (\d+)%,var\((--[^)]+)\)\)/);assert.ok(match, value);const a=resolve(vars[match[1]]),b=resolve(vars[match[3]]),p=Number(match[2])/100;return a.map((v,i)=>v*p+b[i]*(1-p));};
  for(const tone of ['success','warning','danger','info','pending','neutral']){const fg=resolve(vars['--ui-'+tone]),surface=resolve(vars['--surface']),bg=fg.map((v,i)=>v*.12+surface[i]*.88);const a=luminance(fg),b=luminance(bg),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);assert.ok(contrast>=4.5,`${dark?'dark':'light'} ${tone}: ${contrast.toFixed(2)}`);}
 }
});

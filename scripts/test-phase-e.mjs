import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve('.');
const folder=await mkdtemp(join(root,'.phase-e-test-'));
try{
 const outfile=join(folder,'tests.mjs');
 await build({entryPoints:['tests/phase-e.test.ts'],outfile,bundle:true,platform:'node',format:'esm',packages:'external',tsconfig:'tsconfig.json'});
 await import(pathToFileURL(outfile));
}finally{
 if(!resolve(folder).startsWith(join(root,'.phase-e-test-')))throw Error('Directorio temporal fuera del proyecto');
 await rm(folder,{recursive:true,force:true});
}

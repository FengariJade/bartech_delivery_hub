import {build} from 'esbuild';
import {mkdtemp,writeFile,rm,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=await mkdtemp('.phase-a-test-');
try {
 await build({entryPoints:['src/app/projects/project-context.service.ts'],outfile:`${dir}/context.mjs`,bundle:true,platform:'node',format:'esm',packages:'external',tsconfig:'tsconfig.json'});
 const {ProjectContextService,ROLES,MODALITIES,MODALITY_LABELS}=await import(pathToFileURL(`${process.cwd()}/${dir}/context.mjs`));
 const ctx=new ProjectContextService();
 assert.equal(ctx.load('unknown'),false);assert.equal(ctx.project(),null);
 assert.equal(ctx.load('erp-corporativo'),true);assert.equal(ctx.client().name,'Empresa ABC');assert.equal(ctx.project().phases.length,5);assert.equal(ctx.project().phases[2].status,'active');assert.equal(ctx.contract().modality,'bolsa_horas');assert.equal(ctx.role(),'Gerente de servicio');
 for(const role of ROLES){ctx.role.set(role);assert.equal(ctx.canSee()('summary'),true);assert.equal(ctx.isClientRole(),role.startsWith('Cliente'));}
 ctx.role.set('Desarrollador');assert.equal(ctx.canSee()('settings'),false);assert.equal(ctx.canSee()('development'),true);
 ctx.role.set('Cliente solicitante');assert.equal(ctx.canSee()('audit'),false);assert.equal(ctx.canSee()('requirements'),true);
 ctx.role.set('Admin');assert.equal(ctx.canSee()('settings'),true);
 for(const modality of MODALITIES){ctx.setModality(modality);assert.equal(ctx.modality(),modality);assert.equal(ctx.modalityLabel(),MODALITY_LABELS[modality]);}
 ctx.setFilter('requirements','ERP');ctx.setFilter('files','PDF');assert.equal(ctx.filters()['requirements'],'ERP');
 ctx.clear();assert.equal(ctx.project(),null);assert.equal(ctx.contract(),null);assert.equal(ctx.client(),null);assert.deepEqual(ctx.filters(),{});assert.equal(ctx.role(),'Gerente de servicio');
 const routes=await readFile('src/app/projects/project.routes.ts','utf8');
 const screens=['summary','contract','requirements','requirement-detail','estimates','hours','development','quality','deliveries','closing','files','communications','members','audit','settings'];
 for(const name of screens){assert.ok(routes.includes(`import('./${name}')`));const source=await readFile(`src/app/projects/${name}.ts`,'utf8');const external=source.match(/templateUrl:'([^']+)'/);const template=external?await readFile('src/app/projects/'+external[1],'utf8'):source;assert.match(template,/app-(?:list|detail|dashboard|wizard|settings)-template|app-operations|app-project-section/);}
 assert.ok(routes.includes("path:'requirements/:reqId'"));assert.ok(routes.includes("redirectTo:'summary'"));
 console.log('PASS: mock lifecycle, nine roles, five modalities, filters and 15 lazy route/template contracts.');
} finally {await rm(dir,{recursive:true,force:true});}

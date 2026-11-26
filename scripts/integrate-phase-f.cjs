const fs=require('fs');
let p='src/app/projects/project-context.service.ts',s=fs.readFileSync(p,'utf8').replace('computed, Injectable, signal','computed, Injectable, signal, inject');
s="import {PermissionService} from '../core/permission.service';\nimport {AuthService} from '../core/auth.service';\nimport {GlobalStore} from '../global/store';\nimport {Resource} from '../global/models';\n"+s;
s=s.slice(0,s.indexOf('// UI permission matrix'))+s.slice(s.indexOf('@Injectable'));
s=s.replace('export class ProjectContextService {',`export class ProjectContextService {
 private permissions=inject(PermissionService);private store=inject(GlobalStore);private auth=inject(AuthService);
 constructor(){this.auth.registerReset(()=>{this.clear();this.saved.set({});this.deleted.set([])});}
`);
s=s.replace("readonly role=signal<ProjectRole>('Gerente de servicio');",`readonly role=computed<ProjectRole>(()=>{const name=this.permissions.role()?.name;return name==='Administrador'?'Admin':name==='Comercial/KAM'?'Comercial':ROLES.includes(name as ProjectRole)?name as ProjectRole:'Desarrollador'});`);
s=s.replace("readonly isClientRole=computed(()=>this.role().startsWith('Cliente'));","readonly isClientRole=computed(()=>this.permissions.isClient());");
s=s.replace("readonly canSee=computed(()=>{const allowed=ACCESS[this.role()];return (section:Section)=>allowed.includes(section)});","readonly canSee=computed(()=>{this.permissions.role();this.permissions.auth.user();return (section:Section)=>this.permissions.can(section==='summary'||section==='contract'?'projects':section as Resource,'view',undefined,this.project()?.id??'')});");
let start=s.indexOf(' load(id:string){'),end=s.indexOf(' setModality(',start);
s=s.slice(0,start)+` load(id:string){
 this.clear();const row=this.store.projects().find(p=>p.id===id&&!p.deleted);
 if(!row||!this.permissions.can('projects','view',undefined,id))return false;
 this.project.set({id:row.id,name:row.name,startDate:row.startDate,endDate:row.endDate,progress:row.progress,status:row.status,phases:row.phases.map((p,i)=>({name:p.name,status:i<row.currentPhase?'completed':i===row.currentPhase?'active':'pending'}))});
 const client=this.store.clients().find(c=>c.id===row.clientId);this.client.set(client?{name:client.name,type:client.type,email:client.email,phone:client.phone}:null);
 this.contract.set({modality:row.modality as Modality,startDate:row.startDate,endDate:row.endDate,version:1});
 const saved=this.saved()[id];if(saved){this.project.set(structuredClone(saved.project));this.client.set(structuredClone(saved.client));}return true;
 }
`+s.slice(end);
s=s.replace(";this.role.set('Gerente de servicio')",'');fs.writeFileSync(p,s);
p='src/app/projects/project-layout.ts';s=fs.readFileSync(p,'utf8');start=s.indexOf('@if(dev){');end=s.indexOf('<div class="project-route-content"',start);s=s.slice(0,start)+s.slice(end);s=s.replace('if(this.roles.includes(value))this.context.role.set(value)','/* Role follows authenticated membership. */');fs.writeFileSync(p,s);
p='src/app/core/navigation.service.ts';s=fs.readFileSync(p,'utf8');s="import {PermissionService} from './permission.service';\n"+s;s=s.replace('router=inject(Router);','permissions=inject(PermissionService);router=inject(Router);');start=s.indexOf(" {title:'WORKSPACE'");end=s.indexOf(' ]);',start);s=s.slice(0,start)+` ...(this.url().startsWith('/home')?[{title:'HOME',links:[['house','Resumen general','/home'],['check-square','Mi trabajo','/home/my-work']]}]:this.url().startsWith('/settings')?[{title:'CONFIGURACIÓN',links:[...(this.permissions.can('roles','view',undefined,'')?[['shield-check','Roles','/settings/roles']]:[]),...(this.permissions.can('accounts','view',undefined,'')?[['key','Cuentas','/settings/accounts']]:[])]}]:this.url().startsWith('/users')?[{title:'EQUIPO',links:[['users','Usuarios','/users']]}]:[{title:'PROYECTOS Y CLIENTES',links:[['stack','Proyectos','/projects'],...(this.permissions.can('clients','view',undefined,'')&&!this.permissions.isClient()?[['buildings','Clientes','/clients']]:[])]}])
`+s.slice(end);fs.writeFileSync(p,s);
p='src/styles.css';s=fs.readFileSync(p,'utf8').replace("@import './app/global/global.css';",'').replace("@import './tokens.css';","@import './tokens.css';\n@import './app/global/global.css';");fs.writeFileSync(p,s);

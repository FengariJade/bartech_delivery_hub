import {PermissionService} from './permission.service';
import {Injectable,inject,signal,computed} from '@angular/core';
import {Router,NavigationEnd} from '@angular/router';
import {ProjectContextService,Section} from '../projects/project-context.service';
import {AnimationService,MOTION} from './animation.service';
export interface ProjectMenuGroup {label:string;items:{label:string;icon:string;route:Section;permission:Section}[]}
const item=(label:string,icon:string,route:Section)=>({label,icon,route,permission:route});
export const PROJECT_MENU:ProjectMenuGroup[]=[
 {label:'General',items:[item('Resumen','squares-four','summary'),item('Contrato y horas','file-text','contract')]},
 {label:'Operación',items:[item('Requerimientos','list-checks','requirements'),item('Estimaciones','calculator','estimates'),item('Horas','clock','hours')]},
 {label:'Calidad y entrega',items:[item('Desarrollo','code','development'),item('Calidad','shield-check','quality'),item('Entregas','package','deliveries')]},
 {label:'Cierre',items:[item('Conformidades e informes','seal-check','closing')]},
 {label:'Proyecto',items:[item('Archivos','folder','files'),item('Comunicaciones','chat-circle','communications'),item('Miembros','users','members'),item('Auditoría','clock-counter-clockwise','audit'),item('Configuración','gear','settings')]}
];
@Injectable({providedIn:'root'}) export class NavigationService {
 permissions=inject(PermissionService);router=inject(Router);context=inject(ProjectContextService);motion=inject(AnimationService);
 url=signal(this.router.url);project=computed(()=>/^\/projects\/[^/?]+/.test(this.url()));
 menus=computed(()=>this.project()?PROJECT_MENU.map(g=>({title:g.label,links:g.items.filter(i=>this.context.canSee()(i.permission)).map(i=>[i.icon,i.label,`/projects/${this.context.project()?.id??this.url().split('/')[2]}/${i.route}`])})).filter(g=>g.links.length):[
 ...(this.url().startsWith('/home')?[{title:'HOME',links:[['house','Resumen general','/home'],['check-square','Mi trabajo','/home/my-work']]}]:this.url().startsWith('/settings')?[{title:'CONFIGURACIÓN',links:[...(this.permissions.can('roles','view',undefined,'')?[['shield-check','Roles','/settings/roles']]:[]),...(this.permissions.can('accounts','view',undefined,'')?[['key','Cuentas','/settings/accounts']]:[])]}]:this.url().startsWith('/users')?[{title:'EQUIPO',links:[['users','Usuarios','/users']]}]:[{title:'PROYECTOS Y CLIENTES',links:[['stack','Proyectos','/projects'],...(this.permissions.can('clients','view',undefined,'')&&!this.permissions.isClient()?[['buildings','Clientes','/clients']]:[])]}])
 ]);
 active(path:string){const url=this.url().split('?')[0];return url===path||(path!=='/'&&url.startsWith(path+'/'))}
 constructor(){this.router.events.subscribe(async e=>{if(e instanceof NavigationEnd){
  const panel=document.querySelector('.context-content');
  const changed=this.project()!==/^\/projects\/[^/?]+/.test(e.urlAfterRedirects);
  if(changed&&panel)await this.motion.routeExit(panel);
  this.url.set(e.urlAfterRedirects);
  if(changed&&panel)requestAnimationFrame(()=>{this.motion.routeEnter(panel);this.motion.enter(panel.querySelectorAll('section a'),MOTION.stagger)});
 }})}
}

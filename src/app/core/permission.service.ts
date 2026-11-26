import {Directive,Injectable,TemplateRef,ViewContainerRef,computed,effect,inject,input} from '@angular/core';
import {CanActivateFn,Router} from '@angular/router';
import {toSignal} from '@angular/core/rxjs-interop';
import {AuthService} from './auth.service';
import {GlobalStore} from '../global/store';
import {Action,Resource,Scope,clientForbidden} from '../global/models';
@Injectable({providedIn:'root'}) export class PermissionService {
 auth=inject(AuthService);store=inject(GlobalStore);router=inject(Router);private navigation=toSignal(this.router.events);projectId=computed(()=>{this.navigation();return /^\/projects\/([^/?]+)/.exec(this.router.url)?.[1]??''});
 globalRole=computed(()=>this.store.roles().find(r=>r.id===this.auth.user()?.roleId));
 isClient=computed(()=>this.auth.user()?.type==='Cliente'||!!this.globalRole()?.client);
 role=computed(()=>this.roleFor(this.projectId()));
 roleFor(projectId=''){const user=this.auth.user();return this.store.roles().find(r=>r.id===(user?.projects[projectId]||user?.roleId))}
 can(resource:Resource,action:Action,scope?:Scope,projectId=this.projectId(),ownerId?:string):boolean{const user=this.auth.user();if(!user)return false;if(this.isClient()&&clientForbidden.includes(resource))return false;const role=this.roleFor(projectId);const project=this.store.projects().find(p=>p.id===projectId&&!p.deleted);return !!role?.permissions.some(p=>{if(p.resource!==resource||p.action!==action||scope&&p.scope!==scope)return false;if(!projectId)return p.scope!=='own'||!ownerId||ownerId===user.id;if(!project)return false;if(this.isClient()&&project.clientId!==user.clientId)return false;return p.scope==='all'||p.scope==='own_client'&&project.clientId===user.clientId||p.scope==='assigned_projects'&&Object.hasOwn(user.projects,projectId)||p.scope==='own'&&(!ownerId||ownerId===user.id)&&Object.hasOwn(user.projects,projectId)})}
}
@Directive({selector:'[appCan]',standalone:true}) export class CanDirective {appCan=input.required<string>();private template=inject(TemplateRef);private view=inject(ViewContainerRef);private permissions=inject(PermissionService);constructor(){effect(()=>{const [resource,action]=this.appCan().split(':');this.view.clear();if(this.permissions.can(resource as Resource,action as Action))this.view.createEmbeddedView(this.template)})}}
export const permissionGuard:CanActivateFn=(route)=>{const permission=inject(PermissionService),router=inject(Router);const projectId=route.paramMap.get('id')??route.parent?.paramMap.get('id')??'';const path=route.routeConfig?.path?.split('/')[0]??'';const resource=projectId?(path==='summary'||path==='contract'||path==='projects'||!path?'projects':path):(route.data['resource']??path);return permission.can(resource as Resource,'view',undefined,projectId)||router.createUrlTree(['/home'],{queryParams:{denied:1}})};

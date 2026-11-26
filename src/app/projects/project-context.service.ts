import {PermissionService} from '../core/permission.service';
import {AuthService} from '../core/auth.service';
import {GlobalStore} from '../global/store';
import {Resource} from '../global/models';
import {computed, Injectable, signal, inject} from '@angular/core';

export const ROLES = ['Admin','Gerente de servicio','Líder técnico','Desarrollador','QA','Comercial','Finanzas','Cliente solicitante','Cliente aprobador'] as const;
export type ProjectRole = typeof ROLES[number];
export const MODALITIES = ['bolsa_horas','software_factory','precio_fijo','soporte_mensual','mantenimiento_evolutivo'] as const;
export type Modality = typeof MODALITIES[number];
export type Section = 'summary'|'contract'|'requirements'|'estimates'|'hours'|'development'|'quality'|'deliveries'|'closing'|'files'|'communications'|'members'|'audit'|'settings';
export interface Project {id:string;name:string;startDate:string;endDate:string;progress:number;status:string;phases: {name:string;status:'completed'|'active'|'pending'}[]}
export interface Client {name:string;type:'empresa'|'personal';email:string;phone:string}
export interface Contract {modality:Modality;startDate:string;endDate:string;version:number}
export const MODALITY_LABELS:Record<Modality,string> = {bolsa_horas:'Bolsa de horas',software_factory:'Software factory',precio_fijo:'Precio fijo',soporte_mensual:'Soporte mensual',mantenimiento_evolutivo:'Mantenimiento evolutivo'};
@Injectable({providedIn:'root'})
export class ProjectContextService {
 private permissions=inject(PermissionService);private store=inject(GlobalStore);private auth=inject(AuthService);
 constructor(){this.auth.registerReset(()=>{this.clear();this.saved.set({});this.deleted.set([])});}

 private saved=signal<Record<string,{project:Project;client:Client}>>({});
 rememberProject(){const project=this.project(),client=this.client();if(project&&client)this.saved.update(s=>({...s,[project.id]:{project:structuredClone(project),client:structuredClone(client)}}));}
 readonly deleted=signal<string[]>([]);
 deleteCurrent(){const id=this.project()?.id;if(id)this.deleted.update(ids=>[...ids,id]);this.project.set(null);}
 readonly project=signal<Project|null>(null);
 readonly client=signal<Client|null>(null);
 readonly contract=signal<Contract|null>(null);
 readonly role=computed<ProjectRole>(()=>{const name=this.permissions.role()?.name;return name==='Administrador'?'Admin':name==='Comercial/KAM'?'Comercial':ROLES.includes(name as ProjectRole)?name as ProjectRole:'Desarrollador'});
 readonly modality=computed(()=>this.contract()?.modality ?? 'bolsa_horas');
 readonly modalityLabel=computed(()=>MODALITY_LABELS[this.modality()]);
 readonly isClientRole=computed(()=>this.permissions.isClient());
 readonly canSee=computed(()=>{this.permissions.role();this.permissions.auth.user();return (section:Section)=>this.permissions.can(section==='summary'||section==='contract'?'projects':section as Resource,'view',undefined,this.project()?.id??'')});
 readonly filters=signal<Record<string,string>>({});
 load(id:string){
 this.clear();const row=this.store.projects().find(p=>p.id===id&&!p.deleted);
 if(!row||!this.permissions.can('projects','view',undefined,id))return false;
 this.project.set({id:row.id,name:row.name,startDate:row.startDate,endDate:row.endDate,progress:row.progress,status:row.status,phases:row.phases.map((p,i)=>({name:p.name,status:i<row.currentPhase?'completed':i===row.currentPhase?'active':'pending'}))});
 const client=this.store.clients().find(c=>c.id===row.clientId);this.client.set(client?{name:client.name,type:client.type,email:client.email,phone:client.phone}:null);
 this.contract.set({modality:row.modality as Modality,startDate:row.startDate,endDate:row.endDate,version:1});
 const saved=this.saved()[id];if(saved){this.project.set(structuredClone(saved.project));this.client.set(structuredClone(saved.client));}return true;
 }
 setModality(modality:Modality){this.contract.update(c=>c?{...c,modality}:null)}
 setFilter(key:string,value:string){this.filters.update(filters=>({...filters,[key]:value}))}
 clear(){this.project.set(null);this.client.set(null);this.contract.set(null);this.filters.set({})}
}

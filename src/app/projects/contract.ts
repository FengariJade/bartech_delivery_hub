import {Component,computed,inject,signal,viewChild,ViewEncapsulation} from '@angular/core';
import {PageHeader,Tabs} from '../shared/page-header';
import {Card} from '../shared/components';
import {DetailTemplate} from '../shared/templates/screen-templates';
import {BalanceMeter,DateField,VersionTag,UserStamp,ApprovalStamp,ActivityTimeline} from '../shared/ui';
import {ChartMotion} from '../shared/ui/chart-motion';
import {ContractService,RequirementsService,PhasePermissions,TEAM} from './phase-c.services';
import {ProjectContextService} from './project-context.service';
import {LoadState} from './load-state';
import {ProjectAlerts} from './project-alerts';
import {AmendmentWizard} from './amendment-wizard';
@Component({standalone:true,encapsulation:ViewEncapsulation.None,host:{class:'phase-c'},styleUrls:['./phase-c.css'],imports:[PageHeader,Tabs,Card,DetailTemplate,BalanceMeter,DateField,VersionTag,UserStamp,ApprovalStamp,ActivityTimeline,ChartMotion,LoadState,ProjectAlerts,AmendmentWizard],templateUrl:'./contract.html'})
export class Screen {service=inject(ContractService);requirements=inject(RequirementsService);context=inject(ProjectContextService);permissions=inject(PhasePermissions);tab=signal(0);wizard=signal(false);team=TEAM;months=['Jul','Ago','Sep','Oct','Nov'];days=computed(()=>Math.ceil((new Date(this.service.current().end+'T23:59:59-05:00').getTime()-Date.now())/86400000));projection=computed(()=>{const average=this.service.monthly().reduce((a,b)=>a+b,0)/this.service.monthly().length;return new Date(Date.now()+this.service.available()/average*30*86400000).toISOString();});history=computed(()=>this.permissions.internal()?this.service.history():this.service.versions().map(v=>({id:String(v.version),date:v.date,text:'v'+v.version+' · Condiciones contractuales actualizadas',author:v.author,previous:v.version>1?String(this.service.versions()[v.version-2]?.hours)+' h':undefined,next:v.hours+' h · vigencia '+v.end})));descriptions:Record<string,string>={bolsa_horas:'Se contrata una bolsa de horas. Cada aprobación reserva esfuerzo y la liquidación registra el consumo; el saldo disponible excluye reservas y consumos.',precio_fijo:'El alcance acordado se controla por hitos. Se cobra según los hitos de pago y las adendas aprobadas.',soporte_mensual:'La cobertura se renueva mensualmente. Los incidentes se atienden según prioridad y SLA; los excedentes requieren autorización.',software_factory:'La capacidad del equipo se controla por rol y periodo. Se factura el esfuerzo aprobado según las tarifas contractuales.',mantenimiento_evolutivo:'Las mejoras se priorizan por periodo y se cobran según el esfuerzo aprobado y las condiciones pactadas.'};wizardRef=viewChild(AmendmentWizard);hasUnsavedChanges=()=>this.wizardRef()?.dirty()??false;constructor(){this.service.syncContext();void this.service.reload();}}



import {KpiTrend} from '../shared/ui/kpi-trend';
import {Component,computed,inject,signal,viewChild,ViewEncapsulation} from '@angular/core';
import {RouterLink} from '@angular/router';
import {PageHeader} from '../shared/page-header';
import {Card,KpiCard,SegmentedProgress,HeatmapGrid} from '../shared/components';
import {DashboardTemplate} from '../shared/templates/screen-templates';
import {BalanceMeter,HoursBar,UserChip,ActivityTimeline} from '../shared/ui';
import {PhaseTimelineComponent} from '../shared/ui/phase-timeline';
import {ChartMotion,CountMotion} from '../shared/ui/chart-motion';
import {EffortChart} from '../shared/ui/effort-chart';
import {ProjectSummaryService,ContractService,RequirementsService,PhasePermissions,WORKFLOW} from './phase-c.services';
import {ProjectContextService} from './project-context.service';
import {ProjectAlerts} from './project-alerts';
import {LoadState} from './load-state';
import {RequirementWizard} from './requirement-wizard';
import {EnterDirective} from '../core/animation.service';
@Component({standalone:true,encapsulation:ViewEncapsulation.None,host:{class:'phase-c'},styleUrls:['./phase-c.css'],imports:[PageHeader,Card,KpiCard,DashboardTemplate,BalanceMeter,HoursBar,UserChip,PhaseTimelineComponent,SegmentedProgress,HeatmapGrid,ActivityTimeline,ChartMotion,CountMotion,KpiTrend,EffortChart,ProjectAlerts,LoadState,RequirementWizard,RouterLink,EnterDirective],templateUrl:'./summary.html'})
export class Screen {summary=inject(ProjectSummaryService);contract=inject(ContractService);requirements=inject(RequirementsService);context=inject(ProjectContextService);permissions=inject(PhasePermissions);wizard=signal(false);member=signal('');workflow=WORKFLOW;kpis=computed(()=>{const rows=this.requirements.items();const common=[{label:'Avance',value:62,unit:'%',change:'14 %',icon:'chart-line-up'},{label:'Tickets activos',value:rows.filter(r=>!['Entregado','Conformidad'].includes(r.status)).length,unit:'',change:'2',icon:'ticket'},{label:'SLA cumplidos',value:94,unit:'%',change:'3 %',icon:'shield-check'},{label:'Bloqueados',value:rows.filter(r=>r.blocked).length,unit:'',change:'1',icon:'warning'},{label:'Tiempo medio de resolución',value:12,unit:'h',change:'2 h',icon:'timer'}];if(this.context.modality()==='bolsa_horas')common.push({label:'Saldo disponible',value:this.contract.available(),unit:'h',change:'8 h',icon:'clock'});else if(this.context.modality()==='precio_fijo'&&this.permissions.internal())common.push({label:'Margen',value:28,unit:'%',change:'4 %',icon:'trend-up'});else if(this.context.modality()==='soporte_mensual')common.push({label:'Incidentes del mes',value:rows.filter(r=>r.type==='Incidencia').length,unit:'',change:'1',icon:'lifebuoy'});return common;});wizardRef=viewChild(RequirementWizard);hasUnsavedChanges=()=>this.wizardRef()?.dirty()??false;constructor(){this.contract.syncContext();void this.summary.reload();}count(status:string){return this.requirements.items().filter(r=>r.status===status).length;}}



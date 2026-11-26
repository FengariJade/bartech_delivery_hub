import {Component,computed,DestroyRef,inject,input,signal} from '@angular/core';
import {AppIcon} from '../../components';
import {DateValue,TONE_ICONS} from '../ui.models';
@Component({selector:'app-sla-indicator',standalone:true,imports:[AppIcon],template:`<span class="ui-inline" [class.ui-sm]="compact()" [attr.data-tone]="tone()" role="status"><app-icon [name]="icons[tone()]"/><span>{{label()}}</span></span>`})
export class SlaIndicator {
 deadline=input.required<DateValue>();riskHours=input(4);compact=input(false);now=signal(Date.now());readonly icons=TONE_ICONS;
 remaining=computed(()=>new Date(this.deadline()).getTime()-this.now());tone=computed(()=>this.remaining()<0?'danger':this.remaining()<=this.riskHours()*3600000?'warning':'success');
 label=computed(()=>{const r=this.remaining();if(!Number.isFinite(r))return 'Sin plazo válido';const m=Math.ceil(Math.abs(r)/60000);const time=m>=1440?Math.floor(m/1440)+' d':m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min';return r<0?'Vencido hace '+time:time+(this.compact()?'':' · '+(this.tone()==='warning'?'En riesgo':'En plazo'));});
 constructor(){const timer=setInterval(()=>this.now.set(Date.now()),60000);inject(DestroyRef).onDestroy(()=>clearInterval(timer));}
}

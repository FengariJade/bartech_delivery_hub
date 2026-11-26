import {Component, computed, input} from '@angular/core';
import {Tooltip} from '../../overlays';
import {TooltipAccessibility} from '../tooltip-accessibility';
import {AppIcon} from '../../components';
import {DateValue} from '../ui.models';
import {exactDate, relativeDate} from '../date-utils';
@Component({selector:'app-date-field',standalone:true,imports:[Tooltip,TooltipAccessibility,AppIcon],template:`<app-tooltip uiTooltip><span trigger class="ui-inline ui-numeric" [attr.data-tone]="tone()">@if(tone()){<app-icon [name]="tone()==='danger'?'warning-octagon':'clock'"/>}<time [attr.datetime]="iso()">{{display()}}</time>@if(tone()){<span>{{tone()==='danger'?'Vencida':'Próxima'}}</span>}</span>{{exact()}} · America/Lima</app-tooltip>`})
export class DateField {
 value=input.required<DateValue>();variant=input<'datetime'|'date'|'relative'>('datetime');highlight=input(false);warningHours=input(24);now=input(Date.now());
 exact=computed(()=>exactDate(this.value()));display=computed(()=>this.variant()==='relative'?relativeDate(this.value()):exactDate(this.value(),this.variant()==='date'));
 iso=computed(()=>{const d=new Date(this.value());return Number.isFinite(d.getTime())?d.toISOString():null});
 tone=computed(()=>{const remaining=new Date(this.value()).getTime()-this.now();return !this.highlight()?null:remaining<0?'danger':remaining<=this.warningHours()*3600000?'warning':null});
}


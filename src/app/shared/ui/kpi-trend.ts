import {AfterViewInit,Directive,ElementRef,inject,input} from '@angular/core';
/** Adapts the existing KpiCard variation without copying or changing its template. */
@Directive({selector:'app-kpi-card[appKpiTrend]',standalone:true})
export class KpiTrend implements AfterViewInit {trend=input<'up'|'down'>('up',{alias:'appKpiTrend'});private el=inject<ElementRef<HTMLElement>>(ElementRef);ngAfterViewInit(){const label=this.el.nativeElement.querySelector<HTMLElement>('.positive');if(label&&this.trend()==='down'){label.textContent=label.textContent?.replace('↑','↓')??'';label.style.color='var(--danger)';}}}

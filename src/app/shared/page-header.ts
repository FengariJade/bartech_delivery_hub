import {AfterViewInit,Component,ElementRef,OnDestroy,computed,inject,input,output,signal,viewChild} from '@angular/core';
import {RouterLink} from '@angular/router';
import {gsap} from 'gsap';
import {AnimationService,MOTION} from '../core/animation.service';
import {AppIcon} from './components';
export interface Breadcrumb {label:string;url?:string}
@Component({selector:'app-status-badge',standalone:true,template:`<span class="status-badge"><span class="status-dot"></span>{{status()}}</span>`})
export class StatusBadge {status=input('En curso')}
@Component({selector:'app-empty-state',standalone:true,imports:[AppIcon],template:`<div class="empty-state"><app-icon name="stack"/><h3>{{title()}}</h3><p>{{description()}}</p><ng-content/></div>`})
export class EmptyState {title=input('Sección en construcción');description=input('Este espacio estará disponible en una próxima fase.')}
@Component({selector:'app-page-header',standalone:true,imports:[RouterLink,StatusBadge],template:`<header class="project-page-header"><div class="header-copy"><nav class="page-breadcrumb" aria-label="Ruta de navegación">@for(crumb of breadcrumb();track $index){@if(!$first){<span aria-hidden="true">›</span>}@if(crumb.url){<a [routerLink]="crumb.url">{{crumb.label}}</a>}@else{<span aria-current="page">{{crumb.label}}</span>}}</nav><div class="title-line"><h1>{{title()}}</h1>@if(status()){<app-status-badge [status]="status()!"/>}</div><p>{{subtitle()}}</p></div><div class="header-actions"><ng-content select="[secondary-actions]"/><ng-content select="[primary-action]"/></div></header><ng-content select="app-tabs"/>`})
export class PageHeader {title=input.required<string>();subtitle=input('');status=input<string>();breadcrumb=input<Breadcrumb[]>([])}
@Component({selector:'app-tabs',standalone:true,template:`<div class="tabs" role="tablist" [attr.aria-label]="label()" #bar>@for(tab of items();track tab;let i=$index){<button role="tab" [id]="uid+'-tab-'+i" [attr.aria-controls]="uid+'-panel'" [attr.aria-selected]="active()===i" [attr.tabindex]="active()===i?0:-1" (click)="select(i)" (keydown)="key($event,i)">{{tab}}</button>}<span class="tab-indicator" #indicator></span></div><div #content role="tabpanel" [id]="uid+'-panel'" [attr.aria-labelledby]="uid+'-tab-'+active()" tabindex="0"><ng-content/></div>`})
export class Tabs implements AfterViewInit,OnDestroy {
 private static counter=0;uid='tabs-'+Tabs.counter++;items=input<string[]>(['General']);label=input('Secciones');active=signal(0);canChange=input<(next:number)=>boolean|Promise<boolean>>(()=>true);changed=output<number>();motion=inject(AnimationService);bar=viewChild.required<ElementRef<HTMLElement>>('bar');indicator=viewChild.required<ElementRef<HTMLElement>>('indicator');content=viewChild.required<ElementRef<HTMLElement>>('content');observer?:ResizeObserver;busy=false;ready=false;
 ngOnChanges(){if(this.active()>=this.items().length)this.active.set(0);if(this.ready)requestAnimationFrame(()=>this.move())}
 ngAfterViewInit(){this.ready=true;this.observer=new ResizeObserver(()=>this.move());this.observer.observe(this.bar().nativeElement);this.move()}
 move(){const button=this.bar().nativeElement.querySelectorAll('button')[this.active()];if(button)gsap.to(this.indicator().nativeElement,{x:button.offsetLeft,width:button.offsetWidth,duration:this.motion.reduced()?MOTION.fast:MOTION.base,ease:MOTION.move})}
 async select(i:number){if(i===this.active()||this.busy)return;if(!await this.canChange()(i))return;this.busy=true;await this.motion.routeExit(this.content().nativeElement);this.active.set(i);this.changed.emit(i);this.move();requestAnimationFrame(()=>{void this.motion.routeEnter(this.content().nativeElement);this.busy=false})}
 key(e:KeyboardEvent,i:number){let next=i;if(e.key==='ArrowRight')next=(i+1)%this.items().length;else if(e.key==='ArrowLeft')next=(i+this.items().length-1)%this.items().length;else if(e.key==='Home')next=0;else if(e.key==='End')next=this.items().length-1;else return;e.preventDefault();void this.select(next);this.bar().nativeElement.querySelectorAll('button')[next].focus()}
 ngOnDestroy(){this.observer?.disconnect();gsap.killTweensOf(this.indicator().nativeElement)}
}

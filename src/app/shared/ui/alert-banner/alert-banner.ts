import {Component,ElementRef,inject,input,output,signal,viewChild} from '@angular/core';
import {gsap} from 'gsap';
import {CollapseDirective,AnimationService,MOTION} from '../../../core/animation.service';
import {ReducedCollapse} from '../collapse-motion';
import {AppIcon} from '../../components';
import {DateField} from '../date-field/date-field';
import {AlertLevel,ALERT_TONES,ALERT_LABELS,TONE_ICONS,DateValue} from '../ui.models';
@Component({selector:'app-alert-banner',standalone:true,imports:[AppIcon,DateField,CollapseDirective,ReducedCollapse],template:`@if(visible()){<div #root class="ui-alert" [attr.data-tone]="tones[level()]" [attr.role]="level()==='critical'?'alert':'status'"><div class="ui-between"><div class="ui-inline"><app-icon [name]="icons[tones[level()]]"/><strong>{{title()}}</strong></div><button class="ui-icon-button" (click)="expanded.set(!expanded())" [attr.aria-expanded]="expanded()" aria-label="Mostrar u ocultar detalles"><app-icon [name]="expanded()?'caret-up':'caret-down'"/></button></div><div uiReducedCollapse [appCollapse]="expanded()"><div class="ui-stack ui-alert-body"><span>{{labels[level()]}} · Debe actuar: {{assignee()}}</span><span>Desde <app-date-field [value]="since()"/></span><div class="ui-inline ui-wrap"><button class="ui-button ui-primary" (click)="resolve.emit()">{{actionLabel()}}</button><button class="ui-button" (click)="snooze.emit()">Posponer</button><button class="ui-button" [disabled]="closing()" (click)="dismiss()">Marcar como atendida</button></div></div></div></div>}`})
export class AlertBanner {
 level=input<AlertLevel>('info');title=input.required<string>();assignee=input.required<string>();since=input.required<DateValue>();actionLabel=input('Resolver');resolve=output<void>();snooze=output<void>();attended=output<void>();
 visible=signal(true);expanded=signal(true);closing=signal(false);root=viewChild<ElementRef<HTMLElement>>('root');motion=inject(AnimationService);readonly tones=ALERT_TONES;readonly labels=ALERT_LABELS;readonly icons=TONE_ICONS;
 async dismiss(){if(this.closing())return;this.closing.set(true);const el=this.root()?.nativeElement;if(el)await new Promise<void>(done=>gsap.to(el,{height:0,opacity:0,paddingTop:0,paddingBottom:0,overflow:'hidden',duration:this.motion.reduced()?0:MOTION.base*.7,ease:MOTION.exit,onComplete:done}));this.visible.set(false);this.attended.emit();}
}


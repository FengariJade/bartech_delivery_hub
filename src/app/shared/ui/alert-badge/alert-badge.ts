import {Component,input} from '@angular/core';
import {AppIcon} from '../../components';
import {AlertLevel,ALERT_TONES,ALERT_LABELS,TONE_ICONS} from '../ui.models';
@Component({selector:'app-alert-badge',standalone:true,imports:[AppIcon],template:`<span class="ui-pill ui-sm" [attr.data-tone]="tones[level()]" [attr.aria-label]="count()+' alertas: '+labels[level()]"><app-icon [name]="icons[tones[level()]]"/><span class="ui-numeric">{{count()>99?'99+':count()}}</span><span class="ui-sr">{{labels[level()]}}</span></span>`})
export class AlertBadge {level=input<AlertLevel>('info');count=input(0);readonly tones=ALERT_TONES;readonly labels=ALERT_LABELS;readonly icons=TONE_ICONS;}

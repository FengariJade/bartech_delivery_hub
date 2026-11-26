import {Component,computed,input} from '@angular/core';
import {EnterDirective} from '../../../core/animation.service';
import {AppIcon} from '../../components';
import {UserChip} from '../user-chip/user-chip';
import {DateField} from '../date-field/date-field';
import {DateValue,UiUser} from '../ui.models';
import {exactDate} from '../date-utils';
export interface Activity {id:string;date:DateValue;text:string;author:UiUser;previous?:string;next?:string;critical?:boolean}
@Component({selector:'app-activity-timeline',standalone:true,imports:[EnterDirective,AppIcon,UserChip,DateField],template:`@for(group of groups();track group.day){@if(groupByDay()){<h3>{{group.day}}</h3>}<ol class="ui-timeline" appStagger data-stagger-limit="12">@for(item of group.items;track item.id){<li [attr.data-tone]="item.critical?'warning':null"><app-icon [name]="item.critical?'shield-check':'check-circle'"/><div class="ui-stack"><app-date-field [value]="item.date"/><p>{{item.text}}</p>@if(item.previous!==undefined){<span class="ui-inline"><del class="ui-muted">{{item.previous}}</del><app-icon name="arrow-right"/><span class="ui-sr">cambió a</span><ins>{{item.next}}</ins></span>}<app-user-chip [user]="item.author" size="sm"/></div></li>}</ol>}@empty{<p class="ui-muted">Sin actividad registrada.</p>}`})
export class ActivityTimeline {items=input.required<readonly Activity[]>();groupByDay=input(true);groups=computed(()=>{const groups=new Map<string,Activity[]>();for(const item of [...this.items()].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime())){const day=this.groupByDay()?exactDate(item.date,true):'all';groups.set(day,[...(groups.get(day)??[]),item]);}return [...groups].map(([day,items])=>({day,items}));});}

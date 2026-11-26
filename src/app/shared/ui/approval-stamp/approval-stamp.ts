import {Component,input} from '@angular/core';
import {EnterDirective} from '../../../core/animation.service';
import {AppIcon} from '../../components';
import {UserChip} from '../user-chip/user-chip';
import {DateField} from '../date-field/date-field';
import {VersionTag} from '../version-tag/version-tag';
import {DateValue,UiUser} from '../ui.models';
@Component({selector:'app-approval-stamp',standalone:true,imports:[EnterDirective,AppIcon,UserChip,DateField,VersionTag],template:`<div appEnter class="ui-inline ui-wrap ui-approval" [attr.data-tone]="state()==='approved'?'success':state()==='rejected'?'danger':'pending'"><app-icon [name]="state()==='approved'?'check-circle':state()==='rejected'?'x-circle':'clock-countdown'"/><span>{{state()==='approved'?'Aprobado por':state()==='rejected'?'Rechazado por':'Pendiente de'}}</span><app-user-chip [user]="user()" size="sm"/>· <app-date-field [value]="date()"/>· versión <app-version-tag [version]="version()"/></div>`})
export class ApprovalStamp {state=input<'approved'|'rejected'|'pending'>('approved');user=input.required<UiUser>();date=input.required<DateValue>();version=input.required<number>();}

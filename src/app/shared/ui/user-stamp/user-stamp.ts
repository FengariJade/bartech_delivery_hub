import {Component,input} from '@angular/core';
import {DateField} from '../date-field/date-field';
import {DateValue,UiUser} from '../ui.models';
@Component({selector:'app-user-stamp',standalone:true,imports:[DateField],template:`<span class="ui-inline"><span>{{user().name}}</span><span aria-hidden="true">·</span><app-date-field [value]="date()" variant="relative"/></span>`})
export class UserStamp {user=input.required<UiUser>();date=input.required<DateValue>();}

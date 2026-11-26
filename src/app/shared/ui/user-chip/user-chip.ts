import {Component, computed, input, signal} from '@angular/core';
import {UiUser} from '../ui.models';
@Component({selector:'app-user-chip',standalone:true,template:`<span class="ui-user" [class.ui-sm]="size()==='sm'"><span class="ui-avatar">@if(user().photo && failedPhoto()!==user().photo){<img [src]="user().photo" alt="" (error)="failedPhoto.set(user().photo)"/>}@else{ {{initials()}} }</span><span>{{user().name}}@if(showRole() && user().role){<small class="ui-muted">{{user().role}}</small>}</span></span>`})
export class UserChip {user=input.required<UiUser>();size=input<'sm'|'md'>('md');showRole=input(false);failedPhoto=signal<string|undefined>(undefined);initials=computed(()=>this.user().name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase());}

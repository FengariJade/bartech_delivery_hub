import {Component,input,output} from '@angular/core';
import {AppIcon} from '../../components';
import {UserStamp} from '../user-stamp/user-stamp';
import {DateValue,UiUser} from '../ui.models';
export type EvidenceKind='file'|'image'|'log'|'email'|'commit'|'pr'|'test';
export interface Evidence {id:string;kind:EvidenceKind;name:string;author:UiUser;date:DateValue;action?:'open'|'download'}
@Component({selector:'app-evidence-list',standalone:true,imports:[AppIcon,UserStamp],template:`<ul class="ui-list">@for(item of items();track item.id){<li class="ui-evidence"><app-icon [name]="icons[item.kind]"/><div class="ui-grow"><strong>{{item.name}}</strong><div><app-user-stamp [user]="item.author" [date]="item.date"/></div></div><button class="ui-button" [attr.aria-label]="(item.action==='download'?'Descargar ':'Abrir ')+item.name" (click)="activate.emit(item)"><app-icon [name]="item.action==='download'?'download-simple':'arrow-square-out'"/>{{item.action==='download'?'Descargar':'Abrir'}}</button></li>}@empty{<li class="ui-muted">No hay evidencias adjuntas.</li>}</ul>`})
export class EvidenceList {items=input.required<readonly Evidence[]>();activate=output<Evidence>();readonly icons:Record<EvidenceKind,string>={file:'file',image:'image',log:'terminal-window',email:'envelope',commit:'git-commit',pr:'git-pull-request',test:'test-tube'};}

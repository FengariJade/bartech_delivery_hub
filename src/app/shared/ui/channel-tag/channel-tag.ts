import {Component,input} from '@angular/core';
import {AppIcon} from '../../components';
export type Channel='Correo'|'Portal'|'Manual'|'API';
@Component({selector:'app-channel-tag',standalone:true,imports:[AppIcon],template:`<span class="ui-pill" data-tone="neutral"><app-icon [name]="icons[channel()]"/>{{channel()}}</span>`})
export class ChannelTag {channel=input.required<Channel>();readonly icons:Record<Channel,string>={Correo:'envelope',Portal:'globe',Manual:'pencil-simple',API:'plugs-connected'};}

import {Component,input} from '@angular/core';
import {Operations} from './operations';
@Component({selector:'app-project-development',standalone:true,imports:[Operations],template:`<app-operations kind="development" [reqId]="reqId()"/>`})
export class Screen {reqId=input<string>();}

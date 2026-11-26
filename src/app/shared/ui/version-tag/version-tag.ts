import {Component,input} from '@angular/core';
@Component({selector:'app-version-tag',standalone:true,template:`<span class="ui-pill ui-sm ui-mono" data-tone="neutral" [attr.aria-label]="'Versión '+version()">v{{version()}}</span>`})
export class VersionTag {version=input.required<number>();}

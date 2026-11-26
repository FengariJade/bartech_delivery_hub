import {computed,Directive,input} from '@angular/core';
import {EntityStatus,STATUS_TONES,Tone} from '../ui.models';
// Reuse Phase A unchanged; opt-in appearance avoids duplicate components.
export {StatusBadge} from '../../page-header';
@Directive({selector:'app-status-badge[uiStatus]',standalone:true,host:{'[attr.data-tone]':'resolvedTone()','[attr.data-size]':'size()','class':'ui-status'}})
export class StatusBadgeAppearance {
 status=input.required<EntityStatus>();tone=input<Tone>();size=input<'sm'|'md'>('md');
 resolvedTone=computed(()=>this.tone()??STATUS_TONES[this.status()]);
}

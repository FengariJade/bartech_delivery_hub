import {CanDeactivateFn} from '@angular/router';
import {inject} from '@angular/core';
import {AuthService} from '../core/auth.service';
import {ConfirmService} from '../shared/ui';
export interface PendingPhaseChanges {hasUnsavedChanges?:()=>boolean}
export const phaseCExit:CanDeactivateFn<PendingPhaseChanges>=(screen)=>!inject(AuthService).forceExit()&&screen.hasUnsavedChanges?.()?inject(ConfirmService).confirm({title:'Salir sin guardar',summary:'Los datos del asistente se perderán si abandonas esta pantalla.',confirmLabel:'Salir sin guardar'}):true;

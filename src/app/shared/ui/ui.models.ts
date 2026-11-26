export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'pending' | 'neutral';
export enum EntityStatus {
  Development = 'En desarrollo', Approved = 'Aprobada', Risk = 'En riesgo',
  Overdue = 'Vencida', Pending = 'Pendiente de aprobación', Draft = 'Borrador'
}
export const STATUS_TONES: Record<EntityStatus, Tone> = {
  [EntityStatus.Development]: 'info', [EntityStatus.Approved]: 'success',
  [EntityStatus.Risk]: 'warning', [EntityStatus.Overdue]: 'danger',
  [EntityStatus.Pending]: 'pending', [EntityStatus.Draft]: 'neutral'
};
export const TONE_ICONS: Record<Tone, string> = {
  success: 'check-circle', warning: 'warning', danger: 'warning-octagon',
  info: 'info', pending: 'clock-countdown', neutral: 'circle-dashed'
};
export interface UiUser { id: string; name: string; role?: string; photo?: string }
export type DateValue = Date | string | number;
export type AlertLevel = 'critical' | 'warning' | 'info' | 'pending';
export const ALERT_TONES: Record<AlertLevel, Tone> = { critical: 'danger', warning: 'warning', info: 'info', pending: 'pending' };
export const ALERT_LABELS: Record<AlertLevel, string> = { critical: 'Crítica', warning: 'Advertencia', info: 'Informativa', pending: 'Pendiente de acción' };

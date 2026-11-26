import {format, formatDistanceToNow, isValid} from 'date-fns';
import {es} from 'date-fns/locale';
import {TZDate} from '@date-fns/tz';
import {DateValue} from './ui.models';
export function limaDate(value: DateValue): Date { return new TZDate(new Date(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T00:00:00-05:00':value).getTime(), 'America/Lima'); }
export function exactDate(value: DateValue, dateOnly = false): string {
  const date = limaDate(value);
  return isValid(date) ? format(date, dateOnly ? 'dd/MM/yyyy' : 'dd/MM/yyyy HH:mm', {locale: es}) : 'Fecha no disponible';
}
export function relativeDate(value: DateValue): string {
  const date = limaDate(value);
  return isValid(date) ? formatDistanceToNow(date, {addSuffix: true, locale: es}) : 'Fecha no disponible';
}

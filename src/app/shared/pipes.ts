import { Pipe, PipeTransform } from '@angular/core';
import { dataCurta, dataLonga, diaMes, formatBRL, iniciais, quandoTexto } from '../data/util';

@Pipe({ name: 'brl' })
export class BrlPipe implements PipeTransform {
  transform(v: number): string {
    return formatBRL(v);
  }
}

@Pipe({ name: 'dataLonga' })
export class DataLongaPipe implements PipeTransform {
  transform(iso: string): string {
    return dataLonga(iso);
  }
}

@Pipe({ name: 'dataCurta' })
export class DataCurtaPipe implements PipeTransform {
  transform(iso: string): string {
    return dataCurta(iso);
  }
}

@Pipe({ name: 'diaMes' })
export class DiaMesPipe implements PipeTransform {
  transform(iso: string): string {
    return diaMes(iso);
  }
}

@Pipe({ name: 'quando' })
export class QuandoPipe implements PipeTransform {
  transform(iso: string): string {
    return quandoTexto(iso);
  }
}

@Pipe({ name: 'iniciais' })
export class IniciaisPipe implements PipeTransform {
  transform(nome: string): string {
    return iniciais(nome);
  }
}

export const PIPES = [BrlPipe, DataLongaPipe, DataCurtaPipe, DiaMesPipe, QuandoPipe, IniciaisPipe] as const;

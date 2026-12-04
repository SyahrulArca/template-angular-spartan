import { Pipe, PipeTransform, inject } from '@angular/core';

import { LocaleService } from './locale.service';

@Pipe({
  name: 't',
  pure: false,
})
export class LocalePipe implements PipeTransform {
  private readonly locale = inject(LocaleService);

  transform(key: string, fallback?: string): string {
    this.locale.ready();
    return this.locale.t(key, fallback);
  }
}

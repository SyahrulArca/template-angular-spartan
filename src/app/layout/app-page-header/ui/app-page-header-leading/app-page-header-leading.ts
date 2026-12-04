import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-page-header-leading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex shrink-0 items-center',
  },
  template: `<ng-content />`,
})
export class AppPageHeaderLeading {}

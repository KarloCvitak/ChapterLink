import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { ImgFadeDirective } from '../directives/img-fade.directive';
import { InViewDirective } from '../directives/in-view.directive';
import { RelativeTimePipe } from '../pipes/relative-time.pipe';

@NgModule({
  declarations: [
    ImgFadeDirective,
    InViewDirective,
    RelativeTimePipe,
  ],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
  ],
  exports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    ImgFadeDirective,
    InViewDirective,
    RelativeTimePipe,
  ],
})
export class SharedModule {}

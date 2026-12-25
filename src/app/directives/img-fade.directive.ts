import { Directive, HostListener, HostBinding } from '@angular/core';

@Directive({ selector: 'img[imgFade]', standalone: false })
export class ImgFadeDirective {
  @HostBinding('style.opacity') opacity = '0';
  @HostBinding('style.transition') transition = 'opacity 0.4s ease';

  @HostListener('load')
  onLoad() { this.opacity = '1'; }

  @HostListener('error')
  onError() { this.opacity = '1'; }
}

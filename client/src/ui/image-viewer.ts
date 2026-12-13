import { tr } from '../../../shared/i18n';
import { h, iconButton, setText } from './dom';
import { ICONS } from './icons';
import { Movable } from './movable';

export interface ViewerImage {
  url: string;
  name: string;
}

const SWIPE_MIN_PX = 60;
const FIXED_QUERY = '(max-width: 900px)';

export function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}

class ImageViewer {
  private readonly dialog: HTMLDialogElement;
  private readonly body: HTMLElement;
  private readonly title: HTMLElement;
  private readonly count: HTMLElement;
  private readonly open: HTMLAnchorElement;
  private readonly prev: HTMLElement;
  private readonly next: HTMLElement;
  private images: readonly ViewerImage[] = [];
  private index = 0;

  constructor() {
    this.title = h('span', { class: 'ui-deliv-viewer__title' });
    this.count = h('span', { class: 'ui-deliv-viewer__count' });
    this.open = h('a', { class: 'ui-btn ui-deliv-viewer__open', text: tr('Abrir'), attrs: { target: '_blank', rel: 'noopener' } }) as HTMLAnchorElement;
    this.prev = iconButton(ICONS.chevronLeft, tr('Anterior'), () => this.step(-1), 'ui-deliv-viewer__nav');
    this.next = iconButton(ICONS.chevronRight, tr('Próximo'), () => this.step(1), 'ui-deliv-viewer__nav');
    this.body = h('div', { class: 'ui-deliv-viewer__body' });
    const bar = h('div', { class: 'ui-deliv-viewer__bar' }, this.prev, h('div', { class: 'ui-deliv-viewer__label' }, this.title, this.count), this.next, this.open, iconButton(ICONS.close, tr('Fechar'), () => this.dialog.close(), 'ui-icon-btn--sm'));
    this.dialog = h(
      'dialog',
      { class: 'ui-deliv-viewer ui-img-viewer', attrs: { 'aria-label': tr('Imagem'), tabindex: '-1' } },
      bar,
      this.body,
    ) as HTMLDialogElement;
    this.dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') e.stopPropagation();
      else if (e.key === 'ArrowLeft') this.step(-1);
      else if (e.key === 'ArrowRight') this.step(1);
    });
    this.dialog.addEventListener('click', (e) => {
      if (e.target === this.dialog) this.dialog.close();
    });
    this.dialog.addEventListener('close', () => this.body.replaceChildren());
    this.wireSwipe();
    (document.querySelector('.ui-root') ?? document.body).append(this.dialog);
    new Movable(this.dialog, bar, { key: 'habblaud.move.imageviewer', enabled: () => !matchMedia(FIXED_QUERY).matches });
  }

  show(images: readonly ViewerImage[], index: number): void {
    if (!images.length) return;
    this.images = images;
    this.render(index);
    if (!this.dialog.open) {
      this.dialog.showModal();
      this.dialog.focus();
    }
  }

  private render(index: number): void {
    this.index = wrapIndex(index, this.images.length);
    const image = this.images[this.index];
    const many = this.images.length > 1;
    setText(this.title, image.name);
    setText(this.count, many ? tr('{0} de {1}', [this.index + 1, this.images.length]) : '');
    this.prev.hidden = !many;
    this.next.hidden = !many;
    this.open.href = image.url;
    this.body.classList.remove('is-zoomed');
    const img = h('img', { class: 'ui-deliv-viewer__img', attrs: { src: image.url, alt: image.name } }) as HTMLImageElement;
    img.addEventListener('click', (e) => this.toggleZoom(img, e));
    img.addEventListener('error', () => this.body.replaceChildren(h('p', { class: 'ui-deliv-viewer__err', text: tr('Não deu para abrir este anexo (o arquivo mudou de lugar ou o computador não respondeu).') })));
    this.body.replaceChildren(img);
  }

  private step(delta: number): void {
    if (this.dialog.open && this.images.length > 1) this.render(this.index + delta);
  }

  private toggleZoom(img: HTMLImageElement, e: MouseEvent): void {
    const box = img.getBoundingClientRect();
    const larger = img.naturalWidth > img.offsetWidth || img.naturalHeight > img.offsetHeight;
    if (!larger && !this.body.classList.contains('is-zoomed')) return;
    const zoomed = this.body.classList.toggle('is-zoomed');
    if (!zoomed || !box.width || !box.height) return;
    this.body.scrollLeft = ((e.clientX - box.left) / box.width) * img.offsetWidth - this.body.clientWidth / 2;
    this.body.scrollTop = ((e.clientY - box.top) / box.height) * img.offsetHeight - this.body.clientHeight / 2;
  }

  private wireSwipe(): void {
    let x0 = 0;
    let y0 = 0;
    this.body.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    }, { passive: true });
    this.body.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0];
      if (!t || (window.visualViewport?.scale ?? 1) > 1.05 || this.body.classList.contains('is-zoomed')) return;
      const dx = t.clientX - x0;
      if (Math.abs(dx) > SWIPE_MIN_PX && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) this.step(dx < 0 ? 1 : -1);
    });
  }
}

let viewer: ImageViewer | null = null;

export function openImageViewer(images: readonly ViewerImage[], index: number): void {
  viewer ??= new ImageViewer();
  viewer.show(images, index);
}

// Seletor "Personagens prontos": janela com busca e filtro por grupo; cada personagem aparece como miniatura desenhada
// pelo mesmo renderizador do escritório (desenhada só quando entra na área visível).
import { tr } from '../../../shared/i18n';
import { characterSprite } from '../art';
import type { Appearance } from '../art/api';
import type { CharacterGroup, CharacterPreset } from '../art/characters/types';
import { groupPresets } from './character-model';
import { h, iconButton } from './dom';
import { ICONS } from './icons';

const THUMB_SCALE = 2;

const FILTERS: readonly { group: CharacterGroup | null; label: string }[] = [
  { group: null, label: tr('Todos') },
  { group: 'hero', label: tr('Heróis') },
  { group: 'villain', label: tr('Vilões') },
  { group: 'edgerunner', label: tr('Edgerunners') },
];

export function presetAppearance(p: CharacterPreset): Appearance {
  return { ...p.base, lanyard: null, gear: p.gear, look: p.look };
}

export interface PickerRequest {
  list: readonly CharacterPreset[];
  selectedId: string | undefined;
  onPick: (id: string) => void;
}

class CharacterPicker {
  private readonly dialog: HTMLDialogElement;
  private readonly input: HTMLInputElement;
  private readonly filters: HTMLButtonElement[];
  private readonly body: HTMLElement;
  private observer: IntersectionObserver | null = null;
  private request: PickerRequest | null = null;
  private filter: CharacterGroup | null = null;

  constructor() {
    this.input = h('input', { class: 'ui-search__input', type: 'search', attrs: { placeholder: tr('Buscar personagem'), 'aria-label': tr('Buscar personagem'), autocomplete: 'off', spellcheck: 'false' } });
    this.input.addEventListener('input', () => this.render());
    const searchIcon = h('span', { class: 'ui-search__icon', attrs: { 'aria-hidden': 'true' } });
    searchIcon.innerHTML = ICONS.search;
    this.filters = FILTERS.map((f) =>
      h('button', { class: 'ui-char__chip', type: 'button', text: f.label, attrs: { 'aria-pressed': String(f.group === null) }, on: { click: () => this.setFilter(f.group) } }),
    );
    this.body = h('div', { class: 'ui-charpick__body' });
    this.dialog = h(
      'dialog',
      { class: 'ui-deliv-modal ui-charpick', attrs: { 'aria-label': tr('Personagens prontos'), tabindex: '-1' } },
      h(
        'div',
        { class: 'ui-charpick__bar' },
        h('strong', { class: 'ui-charpick__title', text: tr('Personagens prontos') }),
        iconButton(ICONS.close, tr('Fechar'), () => this.dialog.close(), 'ui-icon-btn--sm'),
      ),
      h('div', { class: 'ui-charpick__tools' }, h('label', { class: 'ui-search' }, searchIcon, this.input), h('div', { class: 'ui-charpick__filters', role: 'group', attrs: { 'aria-label': tr('Filtrar por grupo') } }, ...this.filters)),
      this.body,
    ) as HTMLDialogElement;
    this.dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') e.stopPropagation();
    });
    this.dialog.addEventListener('click', (e) => {
      if (e.target === this.dialog) this.dialog.close();
    });
    this.dialog.addEventListener('close', () => {
      this.observer?.disconnect();
      this.observer = null;
      this.body.replaceChildren();
      this.request = null;
    });
    (document.querySelector('.ui-root') ?? document.body).append(this.dialog);
  }

  show(request: PickerRequest): void {
    this.request = request;
    this.input.value = '';
    this.filter = null;
    this.syncFilters();
    this.render();
    if (!this.dialog.open) this.dialog.showModal();
    this.input.focus();
  }

  private setFilter(group: CharacterGroup | null): void {
    this.filter = group;
    this.syncFilters();
    this.render();
  }

  private syncFilters(): void {
    FILTERS.forEach((f, i) => this.filters[i].setAttribute('aria-pressed', String(f.group === this.filter)));
  }

  private render(): void {
    const request = this.request;
    if (!request) return;
    this.observer?.disconnect();
    this.observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => this.onVisible(entries), { root: this.body, rootMargin: '120px' });
    const list = this.filter ? request.list.filter((p) => p.group === this.filter) : request.list;
    const groups = groupPresets(list, this.input.value);
    if (!groups.length) {
      this.body.replaceChildren(h('p', { class: 'ui-muted ui-charpick__empty', text: request.list.length ? tr('Nenhum personagem com esse nome.') : tr('Ainda não há personagens prontos.') }));
      return;
    }
    this.body.replaceChildren(
      ...groups.map((g) =>
        h('section', { class: 'ui-charpick__group' }, h('h3', { class: 'ui-charpick__group-title', text: g.title }), ...this.universes(g.items, request)),
      ),
    );
  }

  private universes(items: readonly CharacterPreset[], request: PickerRequest): HTMLElement[] {
    const byUniverse = new Map<string, CharacterPreset[]>();
    for (const p of items) byUniverse.set(p.universe, [...(byUniverse.get(p.universe) ?? []), p]);
    return [...byUniverse].map(([universe, members]) =>
      h('div', { class: 'ui-charpick__universe' }, h('h4', { class: 'ui-charpick__universe-title', text: universe }), h('div', { class: 'ui-charpick__grid' }, ...members.map((p) => this.card(p, request)))),
    );
  }

  private card(p: CharacterPreset, request: PickerRequest): HTMLElement {
    const canvas = h('canvas', { class: 'ui-charpick__thumb', attrs: { 'aria-hidden': 'true' } });
    canvas.dataset.preset = p.id;
    const card = h(
      'button',
      { class: 'ui-charpick__card', type: 'button', attrs: { 'aria-pressed': String(p.id === request.selectedId), 'aria-label': p.name }, on: { click: () => this.pick(p.id) } },
      canvas,
      h('span', { class: 'ui-charpick__name', text: p.name }),
    );
    if (this.observer) this.observer.observe(canvas);
    else this.paintThumb(canvas, p);
    return card;
  }

  private onVisible(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      const target = entry.target;
      if (!entry.isIntersecting || !(target instanceof HTMLCanvasElement)) continue;
      this.observer?.unobserve(target);
      const preset = this.request?.list.find((p) => p.id === target.dataset.preset);
      if (preset) this.paintThumb(target, preset);
    }
  }

  private paintThumb(canvas: HTMLCanvasElement, p: CharacterPreset): void {
    try {
      const s = characterSprite({ appearance: presetAppearance(p), dir: 'down', pose: 'stand', frame: 0 });
      canvas.width = s.canvas.width * THUMB_SCALE;
      canvas.height = s.canvas.height * THUMB_SCALE;
      const g = canvas.getContext('2d');
      if (!g) return;
      g.imageSmoothingEnabled = false;
      g.drawImage(s.canvas, 0, 0, canvas.width, canvas.height);
    } catch (err) {
      console.warn('[ui] falha ao desenhar a miniatura do personagem', err);
    }
  }

  private pick(id: string): void {
    const request = this.request;
    this.dialog.close();
    request?.onPick(id);
  }
}

let picker: CharacterPicker | null = null;

export function openCharacterPicker(request: PickerRequest): void {
  picker ??= new CharacterPicker();
  picker.show(request);
}

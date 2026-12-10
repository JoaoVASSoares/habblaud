// Barra lateral: busca, filtros por conta e por sala (painel do funil) e a lista de salas -> agentes -> subagentes.
// Agente dispensado (ui/dismiss.ts) sai da lista e das contagens da sala; no fim da lista fica quantos são e o
// botão de trazer todos de volta.
import type { AccountInfo, AgentInfo, RoomInfo } from '../../../shared/types';
import { roomTheme } from '../art';
import type { UiComponent, UiContext } from './context';
import { moveAgent, orderAgents } from './agentorder';
import { moveRoom, orderRooms } from './roomorder';
import { isCollapsed, setIds, toggleId } from './roomfold';
import { h, iconButton, KeyedList, setAttr, setHidden, setStyleVar, setText, setTitle } from './dom';
import { plural, shortPath } from './format';
import { ICONS } from './icons';
import { groupRooms, subLevels, type AgentNode, type RoomGroup } from './model';
import { officeIsEmpty } from './overlays';
import { createAgentRow, updateAgentRow } from './rows';
import { createAccountChip, createProgress, updateAccountChip, updateProgress } from './widgets';
import { tr } from '../../../shared/i18n';

interface RoomRefs {
  head: HTMLButtonElement;
  fold: HTMLButtonElement;
  foldIcon: HTMLElement;
  eye: HTMLButtonElement;
  name: HTMLElement;
  count: HTMLElement;
  path: HTMLElement;
  accs: KeyedList<AccountInfo | string>;
  tasks: HTMLElement;
  tasksBar: HTMLElement;
  tasksText: HTMLElement;
  nodes: KeyedList<AgentNode>;
}

interface NodeRefs {
  row: HTMLButtonElement;
  /** Atalho para a janela de terminal do agente. */
  term: HTMLButtonElement;
  /** Linha + atalho: arrastável para reordenar os agentes da sala. */
  head: HTMLElement;
  subsWrap: HTMLElement;
  subsCaption: HTMLElement;
  subs: KeyedList<AgentInfo>;
  /** Nível de recuo de cada sub (1 = filho direto do principal). */
  levels: ReadonlyMap<string, number>;
}

export class Sidebar implements UiComponent {
  readonly el: HTMLElement;
  private input: HTMLInputElement;
  private query = '';
  private filters: HTMLElement;
  private filterList: KeyedList<AccountInfo, HTMLButtonElement>;
  private roomFilters: HTMLElement;
  private foldAll: HTMLButtonElement;
  private filterBtn: HTMLButtonElement;
  private filterBadge: HTMLElement;
  private filterPanel: HTMLElement;
  private accSection: HTMLElement;
  private roomSection: HTMLElement;
  private hiddenRoomsLine: HTMLElement;
  private hiddenRoomsText: HTMLElement;
  private filterOpen = false;
  private expandedKey = '';
  private roomSeq = 0;
  private allRoomIds: string[] = [];
  private collapsedNow: ReadonlySet<string> = new Set();
  private searching = false;
  private roomFilterList: KeyedList<RoomInfo, HTMLButtonElement>;
  private scroller: HTMLElement;
  private rooms: KeyedList<RoomGroup>;
  private roomRefs = new WeakMap<HTMLElement, RoomRefs>();
  private nodeRefs = new WeakMap<HTMLElement, NodeRefs>();
  /** Agentes de cada sala na ordem mostrada (para arrastar e soltar). */
  private shown = new Map<string, AgentNode[]>();
  private dragging: { id: string; room: string } | null = null;
  /** Sala sendo arrastada (reordenar as salas) e a ordem mostrada agora. */
  private draggingRoom: string | null = null;
  private shownRooms: string[] = [];
  private empty: HTMLElement;
  private emptyText: HTMLElement;
  private clearBtn: HTMLButtonElement;
  /** Linha dos dispensados no fim da lista. */
  private dismissedLine: HTMLElement;
  private dismissedText: HTMLElement;
  private lastSelKey = '';

  constructor(private ctx: UiContext) {
    this.input = h('input', {
      class: 'ui-search__input',
      type: 'search',
      attrs: { placeholder: tr('Buscar agente, projeto ou conta'), 'aria-label': tr('Buscar agente, projeto ou conta'), autocomplete: 'off', spellcheck: 'false' },
    });
    this.input.addEventListener('input', () => {
      this.query = this.input.value;
      this.ctx.invalidate();
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (this.input.value) {
          this.input.value = '';
          this.query = '';
          this.ctx.invalidate();
        } else {
          this.input.blur();
        }
      }
    });
    const searchIcon = h('span', { class: 'ui-search__icon', attrs: { 'aria-hidden': 'true' } });
    searchIcon.innerHTML = ICONS.search;
    const search = h('label', { class: 'ui-search' }, searchIcon, this.input, h('kbd', { class: 'ui-kbd', text: '/', title: tr('Atalho: /') }));

    this.filters = h('div', { class: 'ui-acc-filters', role: 'group', attrs: { 'aria-label': tr('Filtrar por conta') } });
    this.filterList = new KeyedList<AccountInfo, HTMLButtonElement>(this.filters, {
      animate: false,
      key: (a) => a.id,
      create: (a) => {
        const chip = createAccountChip('sm');
        const b = h('button', { class: 'ui-acc-filter', type: 'button' }, chip, h('span', { class: 'ui-acc-filter__name' }));
        b.addEventListener('click', () => this.toggleAccount(a.id));
        return b;
      },
      update: (b, a) => {
        const hidden = this.ctx.prefs.hiddenAccounts.includes(a.id);
        updateAccountChip(b.firstElementChild as HTMLElement, a);
        setText(b.lastElementChild!, a.name);
        setAttr(b, 'aria-pressed', String(!hidden));
        setTitle(b, hidden ? tr('Mostrar a {0} na lista, no feed e nos avisos', [a.name]) : tr('Ocultar a {0} na lista, no feed e nos avisos (o escritório continua mostrando todos)', [a.name]));
        b.classList.toggle('is-off', hidden);
      },
    });

    this.roomFilters = h('div', { class: 'ui-room-filters', role: 'group', attrs: { 'aria-label': tr('Filtrar por sala') } });
    this.roomFilterList = new KeyedList<RoomInfo, HTMLButtonElement>(this.roomFilters, {
      animate: false,
      key: (r) => r.id,
      create: (r) => {
        const b = h('button', { class: 'ui-room-filter', type: 'button' }, h('span', { class: 'ui-room-filter__dot', attrs: { 'aria-hidden': 'true' } }), h('span', { class: 'ui-room-filter__name' }));
        b.addEventListener('click', () => this.toggleRoomFilter(r.id));
        return b;
      },
      update: (b, r) => {
        const hidden = this.ctx.prefs.hiddenRooms.includes(r.id);
        setText(b.lastElementChild!, r.name);
        setAttr(b, 'aria-pressed', String(!hidden));
        setTitle(b, hidden ? tr('Mostrar a sala {0} na lista', [r.name]) : tr('Ocultar a sala {0} na lista (o escritório continua mostrando todas)', [r.name]));
        b.classList.toggle('is-off', hidden);
        try {
          setStyleVar(b, '--room', roomTheme(r.seed).accent);
        } catch {
          setStyleVar(b, '--room', '');
        }
      },
    });

    this.foldAll = iconButton(ICONS.chevronUp, tr('Recolher todas'), () => this.toggleAllCollapsed(), 'ui-fold-all');
    this.foldAll.hidden = true;

    const funnelIcon = h('span', { class: 'ui-filter-btn__icon', attrs: { 'aria-hidden': 'true' } });
    funnelIcon.innerHTML = ICONS.filter;
    this.filterBadge = h('span', { class: 'ui-filter-btn__badge', hidden: true });
    this.filterBtn = h('button', {
      class: 'ui-icon-btn ui-filter-btn',
      type: 'button',
      title: tr('Filtros'),
      attrs: { 'aria-label': tr('Filtros'), 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-controls': 'ui-side-filters' },
      on: { click: () => this.setFilterPanel(!this.filterOpen) },
    }, funnelIcon, this.filterBadge);

    this.accSection = h('div', { class: 'ui-filter-pop__sec' }, h('div', { class: 'ui-filter-pop__sechead' }, h('h3', { text: tr('Contas') })), this.filters);
    const roomsAll = h('button', { class: 'ui-link-btn', type: 'button', text: tr('Todas'), on: { click: () => this.ctx.updatePrefs({ hiddenRooms: [] }) } });
    const roomsNone = h('button', { class: 'ui-link-btn', type: 'button', text: tr('Nenhuma'), on: { click: () => this.ctx.updatePrefs({ hiddenRooms: setIds(this.ctx.prefs.hiddenRooms, this.allRoomIds, true) }) } });
    this.roomSection = h('div', { class: 'ui-filter-pop__sec' }, h('div', { class: 'ui-filter-pop__sechead' }, h('h3', { text: tr('Salas') }), h('span', { class: 'ui-filter-pop__all' }, roomsAll, roomsNone)), this.roomFilters);
    this.filterPanel = h('div', { class: 'ui-filter-pop', role: 'group', hidden: true, attrs: { 'aria-label': tr('Filtros'), id: 'ui-side-filters' } }, this.accSection, this.roomSection);
    this.filterPanel.addEventListener('keydown', (e) => this.filterKey(e));
    this.filterBtn.addEventListener('keydown', (e) => this.filterKey(e));

    this.scroller = h('div', { class: 'ui-side__scroll' });
    const list = h('div', { class: 'ui-rooms', role: 'list', attrs: { 'aria-label': tr('Salas') } });
    this.scroller.append(list);
    this.rooms = new KeyedList<RoomGroup>(list, {
      key: (g) => g.room.id,
      create: (g) => this.createRoom(g),
      update: (el, g) => this.updateRoom(el, g),
    });

    this.emptyText = h('p');
    this.clearBtn = h('button', {
      class: 'ui-link-btn',
      type: 'button',
      text: tr('Limpar filtros'),
      on: {
        click: () => {
          this.input.value = '';
          this.query = '';
          this.ctx.updatePrefs({ hiddenAccounts: [], hiddenRooms: [] });
        },
      },
    });
    this.empty = h('div', { class: 'ui-side__empty', hidden: true }, this.emptyText, this.clearBtn);
    this.scroller.append(this.empty);

    this.hiddenRoomsText = h('span');
    this.hiddenRoomsLine = h(
      'p',
      { class: 'ui-side__dismissed', hidden: true },
      this.hiddenRoomsText,
      h('button', { class: 'ui-link-btn', type: 'button', text: tr('Mostrar'), on: { click: () => this.ctx.updatePrefs({ hiddenRooms: [] }) } }),
    );
    this.scroller.append(this.hiddenRoomsLine);

    // Dispensados: quantos e o botão de trazer todos de volta.
    this.dismissedText = h('span');
    this.dismissedLine = h(
      'p',
      { class: 'ui-side__dismissed', hidden: true },
      this.dismissedText,
      h('button', { class: 'ui-link-btn', type: 'button', text: tr('Trazer de volta'), on: { click: () => this.ctx.restoreDismissed() } }),
    );
    this.scroller.append(this.dismissedLine);

    const close = iconButton(ICONS.close, tr('Fechar painel lateral'), () => ctx.togglePanel('sidebar', false), 'ui-side__close');
    this.el = h(
      'aside',
      { class: 'ui-panel ui-sidebar', attrs: { 'aria-label': tr('Salas e agentes'), id: 'ui-sidebar' } },
      h('div', { class: 'ui-side__head' }, h('div', { class: 'ui-side__title' }, h('h2', { text: tr('Escritório') }), close), h('div', { class: 'ui-side__tools' }, search, this.filterBtn, this.foldAll), this.filterPanel),
      this.scroller,
    );
  }

  focusSearch(): void {
    this.input.focus();
    this.input.select();
  }

  render(): void {
    const snap = this.ctx.store.snapshot;
    const accounts = snap?.accounts ?? [];
    const hidden = new Set(this.ctx.prefs.hiddenAccounts);
    this.filterList.sync(accounts.length > 1 ? accounts : []);

    const sel = this.ctx.selection();
    const selKey = sel ? `${sel.type}:${sel.id}` : '';
    const collapsed = new Set(this.ctx.prefs.collapsedRooms);
    if (selKey !== this.expandedKey) {
      if (sel?.type === 'agent') {
        const roomId = snap?.agents.find((a) => a.id === sel.id)?.roomId;
        if (roomId) {
          this.expandedKey = selKey;
          if (collapsed.delete(roomId)) this.ctx.updatePrefs({ collapsedRooms: [...collapsed] });
        }
      } else {
        this.expandedKey = selKey;
      }
    }
    this.collapsedNow = collapsed;
    this.searching = this.query.trim().length > 0;
    const hiddenRooms = new Set(this.ctx.prefs.hiddenRooms);
    const allRooms = [...(snap?.rooms ?? [])].sort((a, b) => a.slot - b.slot);
    this.roomFilterList.sync(allRooms.length > 1 ? allRooms : []);
    this.allRoomIds = allRooms.map((r) => r.id);
    const hiddenRoomsPresent = allRooms.filter((r) => hiddenRooms.has(r.id)).length;
    const hiddenAccountsPresent = accounts.filter((a) => hidden.has(a.id)).length;
    setHidden(this.accSection, accounts.length <= 1);
    setHidden(this.roomSection, allRooms.length <= 1);
    const hasFilters = accounts.length > 1 || allRooms.length > 1;
    setHidden(this.filterBtn, !hasFilters);
    if (!hasFilters) this.setFilterPanel(false);
    const hiddenCount = hiddenRoomsPresent + hiddenAccountsPresent;
    setText(this.filterBadge, String(hiddenCount));
    setHidden(this.filterBadge, hiddenCount === 0);
    setAttr(this.filterBtn, 'aria-label', hiddenCount ? tr('Filtros ({0} ocultos)', [hiddenCount]) : tr('Filtros'));
    setHidden(this.hiddenRoomsLine, hiddenRoomsPresent === 0);
    if (hiddenRoomsPresent) setText(this.hiddenRoomsText, plural(hiddenRoomsPresent, tr('sala oculta'), tr('salas ocultas')));

    // Ordem das salas escolhida pelo usuário (arrastando o cabeçalho da sala).
    const groups = orderRooms(groupRooms(snap, { query: this.query, hiddenAccounts: hidden, hiddenRooms, dismissed: this.ctx.dismissed }), (g) => g.room.id);
    this.shownRooms = groups.map((g) => g.room.id);
    this.rooms.sync(groups);
    this.renderFoldAll();

    this.renderDismissed();
    const filtering = this.query.trim().length > 0 || hidden.size > 0 || allRooms.some((r) => hiddenRooms.has(r.id));
    const total = (snap?.agents.length ?? 0) - this.ctx.dismissed.size;
    // Escritório vazio sem filtro: o cartão central já explica; a lista não repete o aviso.
    const showEmpty = groups.length === 0 && (filtering || !officeIsEmpty(this.ctx));
    setHidden(this.empty, !showEmpty);
    if (showEmpty) {
      setText(
        this.emptyText,
        filtering && total > 0
          ? this.query.trim()
            ? tr('Nenhum agente encontrado para “{0}”.', [this.query.trim()])
            : tr('Nenhum agente nas contas e salas selecionadas.')
          : tr('Nenhuma sessão aberta no momento.'),
      );
      setHidden(this.clearBtn, !(filtering && total > 0));
    }

    // Ao mudar a seleção (ex.: clique no canvas), traz o item para a área visível.
    if (selKey !== this.lastSelKey) {
      this.lastSelKey = selKey;
      if (sel) {
        const target =
          sel.type === 'agent'
            ? this.el.querySelector<HTMLElement>(`.ui-agent[data-id="${CSS.escape(sel.id)}"]`)
            : this.el.querySelector<HTMLElement>(`.ui-room[data-key="${CSS.escape(sel.id)}"] .ui-room__head`);
        target?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }

  /** Linha "N dispensados · Trazer de volta" no fim da lista (só os principais contam). */
  private renderDismissed(): void {
    const mains = (this.ctx.store.snapshot?.agents ?? []).filter((a) => a.kind === 'main' && this.ctx.dismissed.has(a.id)).length;
    setHidden(this.dismissedLine, mains === 0);
    if (mains) setText(this.dismissedText, plural(mains, tr('agente dispensado'), tr('agentes dispensados')));
  }

  private renderFoldAll(): void {
    const ids = this.shownRooms;
    setHidden(this.foldAll, ids.length < 2);
    const allFolded = ids.length > 0 && ids.every((id) => this.collapsedNow.has(id));
    this.foldAll.disabled = this.searching;
    if (this.foldAll.dataset.folded === String(allFolded)) return;
    this.foldAll.dataset.folded = String(allFolded);
    this.foldAll.innerHTML = allFolded ? ICONS.chevronDown : ICONS.chevronUp;
    const label = allFolded ? tr('Expandir todas') : tr('Recolher todas');
    setTitle(this.foldAll, label);
    setAttr(this.foldAll, 'aria-label', label);
  }

  private toggleAllCollapsed(): void {
    const allFolded = this.foldAll.dataset.folded === 'true';
    this.ctx.updatePrefs({ collapsedRooms: setIds(this.ctx.prefs.collapsedRooms, this.shownRooms, !allFolded) });
  }

  private toggleCollapse(id: string): void {
    this.ctx.updatePrefs({ collapsedRooms: toggleId(this.ctx.prefs.collapsedRooms, id) });
  }

  private setFilterPanel(open: boolean): void {
    if (this.filterOpen === open) return;
    this.filterOpen = open;
    setHidden(this.filterPanel, !open);
    setAttr(this.filterBtn, 'aria-expanded', String(open));
    if (open) document.addEventListener('pointerdown', this.onOutsidePointer, true);
    else document.removeEventListener('pointerdown', this.onOutsidePointer, true);
  }

  private onOutsidePointer = (e: PointerEvent): void => {
    const t = e.target;
    if (t instanceof Node && (this.filterPanel.contains(t) || this.filterBtn.contains(t))) return;
    this.setFilterPanel(false);
  };

  private filterKey(e: KeyboardEvent): void {
    if (e.key !== 'Escape' || !this.filterOpen) return;
    e.stopPropagation();
    this.setFilterPanel(false);
    this.filterBtn.focus();
  }

  private toggleRoomFilter(id: string): void {
    this.ctx.updatePrefs({ hiddenRooms: toggleId(this.ctx.prefs.hiddenRooms, id) });
  }

  private toggleAccount(id: string): void {
    const set = new Set(this.ctx.prefs.hiddenAccounts);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    this.ctx.updatePrefs({ hiddenAccounts: [...set] });
  }

  // ---------------------------------------------------------------- salas

  private createRoom(g: RoomGroup): HTMLElement {
    const name = h('span', { class: 'ui-room__name' });
    const count = h('span', { class: 'ui-room__count' });
    const accsEl = h('span', { class: 'ui-room__accs' });
    const path = h('span', { class: 'ui-room__path' });
    const tasksBar = createProgress(tr('Progresso das tarefas da sala'));
    const tasksText = h('span', { class: 'ui-room__tasks-text' });
    const tasks = h('span', { class: 'ui-room__tasks' }, tasksBar, tasksText);
    const swatch = h('span', { class: 'ui-room__swatch', attrs: { 'aria-hidden': 'true' } });
    const head = h(
      'button',
      { class: 'ui-room__head', type: 'button' },
      swatch,
      h('span', { class: 'ui-room__line' }, name, count, accsEl),
      path,
      tasks,
    );
    head.addEventListener('click', () => this.ctx.select({ type: 'room', id: g.room.id }, { focus: true }));
    // Botão direito: renomear a sala (ui/roomrename.ts).
    head.addEventListener('contextmenu', (e) => {
      if (!this.ctx.renameRoom) return;
      e.preventDefault();
      const r = head.getBoundingClientRect();
      this.ctx.renameRoom(g.room.id, { x: r.left + 12, y: r.bottom + 4 });
    });
    try {
      setStyleVar(head, '--room', roomTheme(g.room.seed).accent);
    } catch {
      // Sem tema: mantém a cor padrão do CSS.
    }
    const agentsEl = h('ul', { class: 'ui-nodes', attrs: { id: `ui-nodes-${++this.roomSeq}` } });
    const foldIcon = h('span', { class: 'ui-room__fold-icon', attrs: { 'aria-hidden': 'true' } });
    const fold = h('button', { class: 'ui-room__fold', type: 'button', attrs: { 'aria-controls': agentsEl.id } }, foldIcon);
    fold.addEventListener('click', () => this.toggleCollapse(g.room.id));
    const eye = h('button', { class: 'ui-room__eye', type: 'button', title: tr('Ocultar a sala da lista') });
    eye.innerHTML = ICONS.eye;
    eye.addEventListener('click', () => this.toggleRoomFilter(g.room.id));
    const section = h('section', { class: 'ui-room', role: 'listitem' }, head, fold, eye, agentsEl);
    this.wireRoomDrag(head, section, g.room.id);
    const accs = new KeyedList<AccountInfo | string>(accsEl, {
      animate: false,
      key: (a) => (typeof a === 'string' ? a : a.id),
      create: () => createAccountChip('sm'),
      update: (chip, a) => (typeof a === 'string' ? updateAccountChip(chip, undefined, a) : updateAccountChip(chip, a)),
    });
    const nodes = new KeyedList<AgentNode>(agentsEl, {
      key: (n) => n.agent.id,
      create: (n) => this.createNode(n),
      update: (el, n) => this.updateNode(el, n),
    });
    this.roomRefs.set(section, { head, fold, foldIcon, eye, name, count, path, accs, tasks, tasksBar, tasksText, nodes });
    return section;
  }

  private updateRoom(section: HTMLElement, g: RoomGroup): void {
    const r = this.roomRefs.get(section)!;
    const sel = this.ctx.selection();
    setText(r.name, g.room.name);
    const present = g.agents.filter((a) => a.status !== 'offline').length;
    setText(r.count, String(present));
    setTitle(r.count, plural(present, tr('agente'), tr('agentes')));
    setText(r.path, shortPath(g.room.path));
    setTitle(r.head, tr('{0}\nClique para ver a sala', [g.room.path]));
    setAttr(r.head, 'aria-label', tr('Sala {0}, {1}', [g.room.name, plural(present, tr('agente'), tr('agentes'))]));
    r.accs.sync(g.accounts.map((id) => this.ctx.account(id) ?? id));
    const selected = sel?.type === 'room' && sel.id === g.room.id;
    r.head.classList.toggle('is-selected', selected);
    setAttr(r.head, 'aria-current', selected ? 'true' : null);
    section.classList.toggle('is-empty', present === 0);
    const folded = isCollapsed(this.collapsedNow, g.room.id, this.searching);
    section.classList.toggle('is-collapsed', folded);
    setAttr(r.fold, 'aria-expanded', String(!folded));
    setAttr(r.fold, 'aria-label', folded ? tr('Expandir a sala {0}', [g.room.name]) : tr('Recolher a sala {0}', [g.room.name]));
    setTitle(r.fold, folded ? tr('Expandir a sala') : tr('Recolher a sala'));
    const foldState = folded ? 'closed' : 'open';
    if (r.foldIcon.dataset.state !== foldState) {
      r.foldIcon.dataset.state = foldState;
      r.foldIcon.innerHTML = folded ? ICONS.chevronRight : ICONS.chevronDown;
    }
    r.fold.disabled = this.searching;
    setAttr(r.eye, 'aria-label', tr('Ocultar a sala {0} da lista', [g.room.name]));

    const t = g.tasks;
    setHidden(r.tasks, t.total === 0);
    if (t.total > 0) {
      updateProgress(r.tasksBar, t.completed, t.total, t.inProgress);
      setText(r.tasksText, tr('{0}/{1} tarefas', [t.completed, t.total]));
    }
    // Ordem escolhida pelo usuário (arrastando as linhas), guardada no navegador.
    const ordered = orderAgents(g.room.id, g.nodes, (n) => n.agent.sessionId);
    this.shown.set(g.room.id, ordered);
    r.nodes.sync(ordered);
  }

  /** Arrastar o cabeçalho de uma sala reordena as salas da lista. */
  private wireRoomDrag(head: HTMLElement, section: HTMLElement, roomId: string): void {
    head.draggable = true;
    const after = (e: DragEvent) => {
      const rect = head.getBoundingClientRect();
      return e.clientY > rect.top + rect.height / 2;
    };
    const clear = () => {
      for (const el of this.el.querySelectorAll('.ui-room__head.is-drop-before, .ui-room__head.is-drop-after')) el.classList.remove('is-drop-before', 'is-drop-after');
    };
    head.addEventListener('dragstart', (e) => {
      this.draggingRoom = roomId;
      head.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', roomId);
      }
    });
    head.addEventListener('dragend', () => {
      this.draggingRoom = null;
      head.classList.remove('is-dragging');
      clear();
    });
    section.addEventListener('dragover', (e) => {
      const from = this.draggingRoom;
      if (!from || from === roomId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      clear();
      head.classList.add(after(e) ? 'is-drop-after' : 'is-drop-before');
    });
    section.addEventListener('dragleave', () => head.classList.remove('is-drop-before', 'is-drop-after'));
    section.addEventListener('drop', (e) => {
      const from = this.draggingRoom;
      clear();
      if (!from || from === roomId) return;
      e.preventDefault();
      if (moveRoom(this.shownRooms, from, roomId, after(e))) this.ctx.invalidate();
    });
  }

  /** Arrastar a linha de um agente principal reordena os agentes da mesma sala. */
  private wireDrag(head: HTMLElement): void {
    head.draggable = true;
    const id = () => head.dataset.id ?? '';
    const room = () => head.dataset.room ?? '';
    const after = (e: DragEvent) => {
      const rect = head.getBoundingClientRect();
      return e.clientY > rect.top + rect.height / 2;
    };
    const clear = () => {
      for (const el of this.el.querySelectorAll('.ui-node__head.is-drop-before, .ui-node__head.is-drop-after')) el.classList.remove('is-drop-before', 'is-drop-after');
    };
    head.addEventListener('dragstart', (e) => {
      this.dragging = { id: id(), room: room() };
      head.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id());
      }
    });
    head.addEventListener('dragend', () => {
      this.dragging = null;
      head.classList.remove('is-dragging');
      clear();
    });
    head.addEventListener('dragover', (e) => {
      const d = this.dragging;
      if (!d || d.room !== room() || d.id === id()) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      clear();
      head.classList.add(after(e) ? 'is-drop-after' : 'is-drop-before');
    });
    head.addEventListener('dragleave', () => head.classList.remove('is-drop-before', 'is-drop-after'));
    head.addEventListener('drop', (e) => {
      const d = this.dragging;
      clear();
      if (!d || d.room !== room() || d.id === id()) return;
      e.preventDefault();
      const shown = this.shown.get(d.room) ?? [];
      if (moveAgent(d.room, shown, (n) => n.agent.id, (n) => n.agent.sessionId, d.id, id(), after(e))) this.ctx.invalidate();
    });
  }

  // ---------------------------------------------------------------- agentes

  private createNode(n: AgentNode): HTMLElement {
    const row = createAgentRow(n.agent, (id) => this.pick(id));
    const subsCaption = h('span', { class: 'ui-subs__caption' });
    const subsList = h('ul', { class: 'ui-subs__list' });
    const subsWrap = h('div', { class: 'ui-subs', hidden: true }, subsCaption, subsList);
    // Botão irmão da linha (não dentro dela: botão dentro de botão não vale), sobre o status à direita: aparece com
    // o mouse em cima (ou foco) e fica aceso enquanto o terminal do agente estiver aberto.
    const term = h('button', { class: 'ui-node__term', type: 'button' });
    term.innerHTML = ICONS.terminal;
    term.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = row.dataset.id;
      if (id) this.ctx.terminals?.toggle(id, term);
    });
    const head = h('div', { class: 'ui-node__head' }, row, term);
    this.wireDrag(head);
    const li = h('li', { class: 'ui-node' }, head, subsWrap);
    const subs = new KeyedList<AgentInfo>(subsList, {
      key: (a) => a.id,
      create: (a) => h('li', { class: 'ui-subs__item' }, createAgentRow(a, (id) => this.pick(id), 'sm')),
      update: (li2, a) => {
        this.updateRow(li2.firstElementChild as HTMLElement, a);
        setStyleVar(li2, '--ui-sub-level', String(this.nodeRefs.get(li)?.levels.get(a.id) ?? 1));
      },
    });
    this.nodeRefs.set(li, { row, head, term, subsWrap, subsCaption, subs, levels: new Map() });
    return li;
  }

  private updateNode(li: HTMLElement, n: AgentNode): void {
    const r = this.nodeRefs.get(li)!;
    this.updateRow(r.row, n.agent);
    r.head.dataset.id = n.agent.id;
    r.head.dataset.room = n.agent.roomId;
    const router = this.ctx.terminals;
    const a = n.agent;
    const canTerm = !!router?.available && a.status !== 'offline';
    setHidden(r.term, !canTerm);
    if (canTerm && router) {
      const open = router.openAgentId === a.id;
      const live = router.interactive(a.id);
      r.term.classList.toggle('is-on', open);
      r.term.classList.toggle('is-live', live);
      const what = live ? tr('interativo') : tr('ao vivo');
      setTitle(r.term, open ? tr('Fechar o terminal') : tr('Abrir o terminal de {0} ({1})', [a.name, what]));
      setAttr(r.term, 'aria-label', open ? tr('Fechar o terminal de {0}', [a.name]) : tr('Abrir o terminal de {0}', [a.name]));
    }
    const has = n.subTotal > 0;
    setHidden(r.subsWrap, !has);
    if (has) {
      const shown = n.subs.length;
      setText(r.subsCaption, shown === n.subTotal ? plural(n.subTotal, tr('subagente'), tr('subagentes')) : tr('{0} de {1}', [shown, plural(n.subTotal, tr('subagente'), tr('subagentes'))]));
    }
    r.levels = subLevels(n.subs);
    r.subs.sync(n.subs);
  }

  private updateRow(row: HTMLElement, a: AgentInfo): void {
    const sel = this.ctx.selection();
    updateAgentRow(row, a, this.ctx.account(a.account), sel?.type === 'agent' && sel.id === a.id, this.ctx.now(), this.ctx.store.snapshot?.agents);
  }

  private pick(id: string): void {
    this.ctx.select({ type: 'agent', id }, { focus: true });
    // Com um terminal aberto, clicar noutro agente troca o terminal para o dele.
    const t = this.ctx.terminals;
    if (t && t.openAgentId !== null && t.openAgentId !== id && this.ctx.agent(id)) t.open(id);
    if (this.ctx.isNarrow()) this.ctx.togglePanel('sidebar', false);
  }
}

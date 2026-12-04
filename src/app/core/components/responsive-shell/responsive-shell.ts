import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
} from '@angular/core';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { classes, hlm } from '@spartan-ng/helm/utils';

let nextShellId = 0;

/** Marker for the optional top bar projected into `<header>`. */
@Directive({ selector: '[shellHeader]' })
export class ResponsiveShellHeader {}

/** Marker for navigation projected into the desktop sidebar and the mobile sheet. */
@Directive({ selector: '[shellSidebar]' })
export class ResponsiveShellSidebar {}

/** Marker for the optional bottom bar projected into `<footer>`. */
@Directive({ selector: '[shellFooter]' })
export class ResponsiveShellFooter {}

/**
 * Responsive frame only: persistent desktop sidebar (Nova inset, collapse to icons)
 * and a Spartan sheet on small screens. No data, auth, or page state.
 *
 * shortcut: variant inset + collapsible icon, expose inputs if a second shell needs another mode.
 */
@Component({
  selector: 'app-responsive-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSidebarImports],
  templateUrl: './responsive-shell.html',
})
export class ResponsiveShell {
  private readonly document = inject(DOCUMENT);
  private readonly sidebar = inject(HlmSidebarService);

  /** Desktop sidebar is icon-collapsed when true. Two-way. */
  readonly collapsed = model(this.sidebar.state() === 'collapsed');
  /** Mobile sheet is open when true. Ignored until the viewport is below the sidebar breakpoint. */
  readonly mobileOpen = model(this.sidebar.openMobile());

  readonly skipLabel = input('Lewati ke konten');
  readonly sidebarLabel = input('Navigasi utama');
  readonly menuLabel = input('Buka atau tutup navigasi');

  private readonly headerSlot = contentChild(ResponsiveShellHeader);
  private readonly sidebarSlot = contentChild(ResponsiveShellSidebar);
  private readonly footerSlot = contentChild(ResponsiveShellFooter);

  protected readonly shellKey = `shell-${++nextShellId}`;
  protected readonly mainDomId = `${this.shellKey}-main`;
  protected readonly sidebarDomId = `${this.shellKey}-sidebar`;

  protected readonly showHeader = computed(() => !!this.headerSlot() || !!this.sidebarSlot());
  protected readonly showFooter = computed(() => !!this.footerSlot());
  protected readonly hasSidebar = computed(() => !!this.sidebarSlot());

  protected readonly sidebarExpanded = computed(() =>
    this.sidebar.isMobile() ? this.mobileOpen() : !this.collapsed(),
  );

  protected readonly frameClass = computed(() => {
    const header = this.showHeader();
    const footer = this.showFooter();
    const rows =
      header && footer
        ? 'grid-rows-[auto_minmax(0,1fr)_auto]'
        : header
          ? 'grid-rows-[auto_minmax(0,1fr)]'
          : footer
            ? 'grid-rows-[minmax(0,1fr)_auto]'
            : 'grid-rows-[minmax(0,1fr)]';
    return hlm('grid h-full min-h-0 w-full min-w-0', rows);
  });

  protected readonly headerClass = computed(() =>
    hlm(
      'border-border bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-10 h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur md:gap-3 md:px-4',
      this.showHeader() ? 'flex' : 'hidden',
    ),
  );

  protected readonly footerClass = computed(() =>
    hlm(
      'border-border bg-card text-card-foreground shrink-0 border-t px-3 py-2 text-xs md:px-4',
      this.showFooter() ? 'block' : 'hidden',
    ),
  );

  constructor() {
    classes(() => 'bg-background text-foreground block h-full min-h-0 overflow-x-hidden overflow-y-hidden');

    // One effect per axis so a button toggle (service) and a parent write (model) do not overwrite each other.
    let lastCollapsed = this.collapsed();
    let lastDesktopOpen = this.sidebar.open();
    effect(() => {
      const collapsed = this.collapsed();
      const open = this.sidebar.open();
      const collapsedChanged = collapsed !== lastCollapsed;
      const openChanged = open !== lastDesktopOpen;

      if (collapsed !== !open) {
        if (openChanged && !collapsedChanged) this.collapsed.set(!open);
        else this.sidebar.setOpen(!collapsed);
      }

      lastCollapsed = this.collapsed();
      lastDesktopOpen = this.sidebar.open();
    });

    let lastMobileOpen = this.mobileOpen();
    let lastSheetOpen = this.sidebar.openMobile();
    effect(() => {
      const modelOpen = this.mobileOpen();
      const sheetOpen = this.sidebar.openMobile();
      const modelChanged = modelOpen !== lastMobileOpen;
      const sheetChanged = sheetOpen !== lastSheetOpen;

      if (this.sidebar.isMobile() && modelOpen !== sheetOpen) {
        if (sheetChanged && !modelChanged) this.mobileOpen.set(sheetOpen);
        else this.sidebar.setOpenMobile(modelOpen);
      }

      lastMobileOpen = this.mobileOpen();
      lastSheetOpen = this.sidebar.openMobile();
    });
  }

  protected skipToContent(event: Event): void {
    const main = this.document.getElementById(this.mainDomId);
    if (!main) return;
    event.preventDefault();
    main.focus();
  }

  /** The sheet covers the page; a normal link activation should reveal the destination. */
  protected closeMobileOnNavigate(event: Event): void {
    if (!this.sidebar.isMobile() || !this.mobileOpen()) return;
    if (
      event instanceof MouseEvent &&
      (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    ) {
      return;
    }
    const target = event.target;
    if (target instanceof Element && target.closest('a[href]')) this.mobileOpen.set(false);
  }
}

export const ResponsiveShellImports = [
  ResponsiveShell,
  ResponsiveShellHeader,
  ResponsiveShellSidebar,
  ResponsiveShellFooter,
] as const;

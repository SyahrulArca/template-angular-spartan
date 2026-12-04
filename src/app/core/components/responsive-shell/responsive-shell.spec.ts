import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { ResponsiveShellImports } from './responsive-shell';

@Component({
  imports: [ResponsiveShellImports],
  template: `
    <app-responsive-shell [(collapsed)]="collapsed" [(mobileOpen)]="mobileOpen">
      <div shellHeader>Head</div>
      <a shellSidebar href="/nav">Nav</a>
      <p id="body">Body</p>
      <p shellFooter>Foot</p>
    </app-responsive-shell>
  `,
})
class Host {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
}

@Component({
  imports: [ResponsiveShellImports],
  template: `
    <app-responsive-shell>
      <p id="bare">Only</p>
    </app-responsive-shell>
  `,
})
class BareHost {}

describe('ResponsiveShell', () => {
  beforeEach(() => {
    document.cookie = 'sidebar_state=; Max-Age=0; path=/';
    TestBed.inject(HlmSidebarService).setOpen(true);
  });

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, host: fixture.componentInstance, root };
  }

  it('projects slots into landmarks and moves focus from the skip link', () => {
    const { root } = setup();
    const main = root.querySelector('main')!;
    const skip = root.querySelector('a[href^="#shell-"]')!;

    expect(root.querySelector('header')?.textContent).toContain('Head');
    expect(root.querySelector('aside nav')?.textContent).toContain('Nav');
    expect(main.querySelector('#body')?.textContent).toBe('Body');
    expect(root.querySelector('footer')?.textContent).toContain('Foot');
    expect(skip.getAttribute('href')).toBe(`#${main.id}`);
    expect(root.querySelector('button[data-slot=sidebar-trigger]')?.getAttribute('aria-controls')).toBe(
      root.querySelector('aside')?.id,
    );

    skip.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(main);
  });

  it('collapses the desktop sidebar from the model and from the menu button', () => {
    const { fixture, host, root } = setup();
    const sidebar = root.querySelector('hlm-sidebar')!;

    expect(sidebar.getAttribute('data-state')).toBe('expanded');

    host.collapsed.set(true);
    fixture.detectChanges();
    expect(sidebar.getAttribute('data-state')).toBe('collapsed');

    root.querySelector<HTMLButtonElement>('button[data-slot=sidebar-trigger]')!.click();
    fixture.detectChanges();
    expect(host.collapsed()).toBe(false);
    expect(sidebar.getAttribute('data-state')).toBe('expanded');
  });

  it('hides the sidebar and bars when those slots are absent', () => {
    const fixture = TestBed.createComponent(BareHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('aside')).toBeNull();
    expect(root.querySelector('hlm-sidebar')).toBeNull();
    expect(root.querySelector('header')?.classList.contains('hidden')).toBe(true);
    expect(root.querySelector('footer')?.classList.contains('hidden')).toBe(true);
    expect(root.querySelector('#bare')?.textContent).toBe('Only');
  });
});

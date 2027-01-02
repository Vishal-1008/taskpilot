import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RowMenuComponent } from './row-menu.component';

describe('RowMenuComponent', () => {
  let fixture: ComponentFixture<RowMenuComponent>;
  let chosen: string[];

  // The icons for larger screens have the same titles as the menu, and come first
  const icon = (title: string) => fixture.nativeElement.querySelector(`[title="${title}"]`) as HTMLButtonElement;
  const button = (title: string) => fixture.nativeElement.querySelector(`:scope > [title="${title}"], .absolute [title="${title}"]`) as HTMLButtonElement | null;
  const isOpen = () => button('delete todo') !== null;
  const click = (element: HTMLElement) => {
    element.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(RowMenuComponent);
    fixture.componentRef.setInput('type', 'todo');
    chosen = [];
    fixture.componentInstance.edit.subscribe(() => chosen.push('edit'));
    fixture.componentInstance.delete.subscribe(() => chosen.push('delete'));
    fixture.detectChanges();
  });

  it('has an icon for each action, without opening the menu', () => {
    click(icon('edit todo'));
    click(icon('delete todo'));
    expect(chosen).toEqual(['edit', 'delete']);
    expect(isOpen()).toBeFalse();
  });

  it('opens and closes with the button', () => {
    expect(isOpen()).toBeFalse();
    click(button('todo actions')!);
    expect(isOpen()).toBeTrue();
    click(button('todo actions')!);
    expect(isOpen()).toBeFalse();
  });

  it('reports the chosen action and closes', () => {
    for (const action of ['edit', 'delete']) {
      click(button('todo actions')!);
      click(button(`${action} todo`)!);
      expect(isOpen()).toBeFalse();
    }
    expect(chosen).toEqual(['edit', 'delete']);
  });

  it('closes on a click elsewhere and on Escape', () => {
    click(button('todo actions')!);
    click(document.body);
    expect(isOpen()).toBeFalse();

    click(button('todo actions')!);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(isOpen()).toBeFalse();
    expect(document.activeElement).toBe(button('todo actions'));
  });

  it('can turn off editing', () => {
    fixture.componentRef.setInput('editDisabled', true);
    click(button('todo actions')!);
    for (const find of [icon, button]) {
      expect(find('edit todo')!.disabled).toBeTrue();
      expect(find('delete todo')!.disabled).toBeFalse();
    }
  });
});

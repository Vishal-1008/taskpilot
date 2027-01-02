import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RowMenuComponent } from './row-menu.component';

describe('RowMenuComponent', () => {
  let fixture: ComponentFixture<RowMenuComponent>;
  let chosen: string[];

  const button = (title: string) => fixture.nativeElement.querySelector(`[title="${title}"]`) as HTMLButtonElement | null;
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
    expect(button('edit todo')!.disabled).toBeTrue();
    expect(button('delete todo')!.disabled).toBeFalse();
  });
});

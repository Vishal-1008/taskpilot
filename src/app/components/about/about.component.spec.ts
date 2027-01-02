import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AboutComponent } from './about.component';
import { FlowchartComponent } from './flowchart.component';
import { DATA_MODEL, HOW_IT_WORKS, TECH_STACK } from './technical-docs';

describe('AboutComponent', () => {
  let harness: RouterTestingHarness;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'about', component: AboutComponent }])],
    });
    harness = await RouterTestingHarness.create('/about');
    page = harness.routeNativeElement!;
  });

  const openTab = () => page.querySelector('nav [aria-current=page]')?.textContent;

  it('shows the features first', () => {
    expect(openTab()).toBe('Features');
    expect(page.textContent).toContain('Spending limit');
    expect(page.textContent).not.toContain('What is used for what');
  });

  it('shows the technical documentation on the Developers tab', async () => {
    const link = [...page.querySelectorAll<HTMLAnchorElement>('nav a')].find(a => a.textContent === 'Developers')!;
    link.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(openTab()).toBe('Developers');
    expect(page.textContent).not.toContain('Spending limit');
    for (const { name } of [...TECH_STACK, ...HOW_IT_WORKS, ...DATA_MODEL]) {
      expect(page.textContent).toContain(name);
    }

    const button = [...page.querySelectorAll('button')].find(b => b.textContent?.includes('flowchart'))!;
    expect(page.querySelector('app-flowchart')).toBeNull();
    button.click();
    harness.detectChanges();
    expect(page.querySelector('app-flowchart svg')?.textContent).toContain('Cloud Firestore');
    expect(button.textContent).toContain('Hide flowchart');
    button.click();
    harness.detectChanges();
    expect(page.querySelector('app-flowchart')).toBeNull();
  });

  it('uses the same step numbers in the text and the flowchart', () => {
    const numbers = (items: { step?: number }[]) => items.flatMap(item => item.step ?? []);
    expect(numbers(new FlowchartComponent().steps)).toEqual(numbers(HOW_IT_WORKS));
  });
});

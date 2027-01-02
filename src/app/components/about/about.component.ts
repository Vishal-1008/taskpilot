import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideArrowUpRight, LucideChevronDown, LucideCloud, LucideDatabase, LucideFolderTree, LucideLayers, LucideListTodo,
  LucideRoute, LucideSlidersHorizontal, LucideWallet, LucideWorkflow
} from '@lucide/angular';
import { FlowchartComponent } from './flowchart.component';
import { DATA_MODEL, HOW_IT_WORKS, PROJECT_STRUCTURE, TECH_STACK } from './technical-docs';

@Component({
    selector: 'app-about',
    imports: [
        FlowchartComponent,
        NgTemplateOutlet,
        RouterLink,
        LucideArrowUpRight,
        LucideChevronDown,
        LucideCloud,
        LucideDatabase,
        LucideFolderTree,
        LucideLayers,
        LucideListTodo,
        LucideRoute,
        LucideSlidersHorizontal,
        LucideWallet,
        LucideWorkflow,
    ],
    templateUrl: './about.component.html'
})
export class AboutComponent {
  private query = toSignal(inject(ActivatedRoute).queryParamMap);

  readonly tabs = [
    { id: 'features', label: 'Features' },
    { id: 'developers', label: 'Developers' },
  ];

  /** The open tab comes from the address (/about?tab=developers), so it survives a reload */
  readonly tab = computed(() => this.query()?.get('tab') === 'developers' ? 'developers' : 'features');

  /** The flowchart next to "How it works" */
  readonly isFlowchartOpen = signal(false);

  readonly techStack = TECH_STACK;
  readonly howItWorks = HOW_IT_WORKS;
  readonly projectStructure = PROJECT_STRUCTURE;
  readonly dataModel = DATA_MODEL;

  toggleFlowchart(section: HTMLElement) {
    this.isFlowchartOpen.update(isOpen => !isOpen);
    if (!this.isFlowchartOpen()) return;

    // Once the chart is there: move the section to the top, so the chart isn't drawn below the screen
    setTimeout(() => {
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
    });
  }
}

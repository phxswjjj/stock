import { MenuItem } from 'primeng/api';

import { AfterViewInit, Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Route, Router } from '@angular/router';
import { Menubar } from 'primeng/menubar';

interface ProcessedMenuItem {
  item: MenuItem;
  items?: ProcessedMenuItem[];
}

@Component({
  standalone: false,
  selector: 'app-nav',
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.css']
})
export class NavComponent implements OnInit, AfterViewInit {
  @ViewChild(Menubar) private menu?: Menubar;
  private readonly destroyRef = inject(DestroyRef);
  items!: MenuItem[];

  constructor(private router: Router) { }

  ngAfterViewInit(): void {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationEnd && this.menu?.mobileActive) this.expandCurrentGroup();
    });
  }

  onMenuClick(event: MouseEvent): void {
    if (!(event.target as Element).closest('.p-menubar-button')) return;
    event.stopPropagation();
    if (this.menu?.mobileActive) this.expandCurrentGroup();
  }

  onMenuKeydown(event: KeyboardEvent): void {
    if (['Enter', 'Space'].includes(event.code) && (event.target as Element).closest('.p-menubar-button')
      && this.menu?.mobileActive) this.expandCurrentGroup();
  }

  private expandCurrentGroup(): void {
    if (!this.menu) return;
    const findGroups = (items: ProcessedMenuItem[]): ProcessedMenuItem[] | null => {
      for (const entry of items) {
        if (entry.item.routerLink && this.router.isActive('/' + entry.item.routerLink, {
          paths: 'exact', queryParams: 'ignored', fragment: 'ignored', matrixParams: 'ignored'
        })) return [];
        const childPath = entry.items && findGroups(entry.items);
        if (childPath) return [entry, ...childPath];
      }
      return null;
    };
    this.menu.activeItemPath.set(findGroups(this.menu.processedItems) ?? []);
  }

  ngOnInit(): void {
    this.items = [];
    this.router.config.sort(this.routerCompare);
    this.router.config.forEach(route => {
      const item = this.generateMenuItem(route);
      if (item)
        this.items.push(item);
    });
  }

  generateMenuItem(route: Route, prefixPath: string = ''): MenuItem | null {
    if (!route.path)
      return null;
    else if (!route.data || !route.data['display'])
      return null;

    const fullPath = [prefixPath, route.path].filter(Boolean).join('/');
    const item: MenuItem = {
      label: route.data['display'],
      icon: 'pi pi-fw',
    };
    if (route.data['isDir'] !== true)
      item.routerLink = fullPath;
    if (route.children && route.children.length > 0) {
      item.items = [];
      route.children.sort(this.routerCompare);
      route.children.forEach(childRoute => {
        const childItem = this.generateMenuItem(childRoute, fullPath);
        if (childItem)
          item.items!.push(childItem);
      });
    }
    return item;
  }

  routerCompare(x: Route, y: Route): number {
    let xi = Number.MAX_SAFE_INTEGER;
    let yi = Number.MAX_SAFE_INTEGER;
    if (x.data && x.data['sort'] != undefined)
      xi = x.data['sort'];
    if (y.data && y.data['sort'] != undefined)
      yi = y.data['sort'];
    return xi - yi;
  }

}

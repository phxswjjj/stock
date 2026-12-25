import { TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CalculatorModule } from './calculator.module';
import { NavComponent } from '../share/nav/nav.component';
import { DataManagementComponent } from './data/data-management.component';

describe('資料管理選單', () => {
  it('opens the data management page from the tools menu', async () => {
    await TestBed.configureTestingModule({
      imports: [CalculatorModule],
      declarations: [NavComponent],
      providers: [provideRouter([])],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    const nav = TestBed.createComponent(NavComponent);
    nav.detectChanges();
    const tools = nav.componentInstance.items.find(item => item.label === '工具');
    const page = tools?.items?.find(item => item.label === '資料管理');
    expect(page?.routerLink).toBe('calc/data-management');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/' + page!.routerLink, DataManagementComponent);
    expect(TestBed.inject(Router).url).toBe('/calc/data-management');
    expect(harness.routeNativeElement?.textContent).toContain('管理此瀏覽器的 localStorage 資料');
  });
});

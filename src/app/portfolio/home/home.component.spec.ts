import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { provideRouter, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { MarketQuoteService } from '../../query/market-quote.service';
import { FavoriteQuotesService } from '../../query/favorite-quotes.service';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HomeComponent ],
      imports: [CommonModule, RouterLink],
      providers: [
        provideRouter([]),
        {
          provide: MarketQuoteService,
          useValue: { getQuotes: () => of([
            { code: '00400A', name: '標的一', market: 'TWSE', price: null, change: null, changePercent: null },
            { code: '00401A', name: '標的二', market: 'TWSE', price: null, change: null, changePercent: null }
          ]) }
        },
        {
          provide: FavoriteQuotesService,
          useValue: {
            list: () => [{ code: '00400A', portfolioIds: [] }, { code: '00401A', portfolioIds: [] }],
            has: (code: string) => ['00400A', '00401A'].includes(code),
            listPortfolios: () => []
          }
        }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('expands the category menu and closes it after selection', () => {
    component.collapsedMenu.set(true);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const toggle = element.querySelector<HTMLButtonElement>('.portfolio-toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    element.querySelector<HTMLButtonElement>('.portfolio')!.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('links each favorite to its own trade page', () => {
    const links = fixture.nativeElement.querySelectorAll('.favorite-row a');
    expect(links.length).toBe(2);
    expect(links[0].getAttribute('href')).toContain('/portfolio/trade/00400A');
    expect(links[1].getAttribute('href')).toContain('/portfolio/trade/00401A');
  });

  it('highlights only the item pending category creation until cancellation', () => {
    component.pendingFavoriteCode.set('00401A');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('.favorite-row.pending').length).toBe(1);
    expect(element.querySelector('.favorite-row.pending .code')?.textContent?.trim()).toBe('00401A');

    component.cancelPortfolioCreation();
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(element.querySelector('.favorite-row.pending')).toBeNull();
  });

  it('focuses the name input when the new category form opens', () => {
    component.pendingFavoriteCode.set('00400A');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.new-portfolio input');
    expect(document.activeElement).toBe(input);
  });

  it('refocuses the name input when another item triggers category creation', () => {
    component.pendingFavoriteCode.set('00400A');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector<HTMLInputElement>('.new-portfolio input')!;
    element.querySelector<HTMLButtonElement>('.new-portfolio button[type="button"]')!.focus();
    expect(document.activeElement).not.toBe(input);

    const dataTransfer = new DataTransfer();
    dataTransfer.setData('text/plain', '00401A');
    component.dropFavorite(new DragEvent('drop', { dataTransfer }));
    expect(component.pendingFavoriteCode()).toBe('00401A');
    expect(document.activeElement).toBe(input);
  });

  it('cancels category creation when Escape is pressed in the input', () => {
    component.pendingFavoriteCode.set('00400A');
    component.draftPortfolioName.set('測試');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.new-portfolio input');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.new-portfolio')).toBeNull();
    expect(component.pendingFavoriteCode()).toBeNull();
    expect(component.draftPortfolioName()).toBe('');
  });

  it('keeps the form open for clicks inside and cancels for clicks outside', () => {
    component.pendingFavoriteCode.set('00400A');
    component.draftPortfolioName.set('測試');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.new-portfolio input');
    input.click();
    expect(component.pendingFavoriteCode()).toBe('00400A');
    expect(component.draftPortfolioName()).toBe('測試');

    const outside: HTMLElement = fixture.nativeElement.querySelector('.content2');
    outside.click();
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.new-portfolio')).toBeNull();
    expect(component.draftPortfolioName()).toBe('');
  });
});

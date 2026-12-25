import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { MarketQuoteService } from '../../query/market-quote.service';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HomeComponent ],
      imports: [CommonModule],
      providers: [{
        provide: MarketQuoteService,
        useValue: { getQuotes: () => of([]) }
      }],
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

  it('focuses the name input when the new category form opens', () => {
    component.pendingFavoriteCode.set('00400A');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.new-portfolio input');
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
});

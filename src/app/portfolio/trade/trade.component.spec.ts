import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, convertToParamMap, provideRouter, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { TradeComponent } from './trade.component';

describe('TradeComponent', () => {
  let fixture: ComponentFixture<TradeComponent>;
  let component: TradeComponent;

  beforeEach(async () => {
    const storage = new Map<string, string>();
    spyOn(Storage.prototype, 'getItem').and.callFake(key => storage.get(key) ?? null);
    spyOn(Storage.prototype, 'setItem').and.callFake((key, value) => { storage.set(key, value); });
    await TestBed.configureTestingModule({
      declarations: [TradeComponent],
      imports: [ReactiveFormsModule, RouterLink],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ code: '2330' })),
            snapshot: { queryParamMap: convertToParamMap({ name: '台積電', category: 'id2' }) }
          }
        }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(TradeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows the stock and lets users add, edit and delete trades', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('台積電');
    expect(element.querySelector('a.back')?.getAttribute('href')).toContain('/portfolio?category=id2');
    expect(element.querySelector('form label:nth-of-type(2)')?.textContent).toContain('成交價');
    component.form.setValue({ date: '2026-12-01', amount: 1000, shares: 10, note: '第一筆' });
    component.save();
    component.form.setValue({ date: '2026-12-02', amount: 2000, shares: 20, note: '第二筆' });
    component.save();
    fixture.detectChanges();
    const rows = element.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].querySelector('.price')?.textContent?.trim()).toBe('2,000.00');
    expect(rows[0].textContent).not.toContain('第二筆');
    expect(element.querySelectorAll('thead th').length).toBe(4);
    (rows[1].querySelector('button') as HTMLButtonElement).click();
    component.form.controls.note.setValue('修改');
    component.save();
    fixture.detectChanges();
    (element.querySelectorAll('tbody tr')[1].querySelector('button') as HTMLButtonElement).click();
    expect(component.form.controls.note.value).toBe('修改');
    component.cancel();
    spyOn(window, 'confirm').and.returnValue(true);
    (element.querySelector('tbody tr button:last-child') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('selects the contents of price and shares when focused', () => {
    const element: HTMLElement = fixture.nativeElement;
    for (const name of ['amount', 'shares']) {
      const input = element.querySelector<HTMLInputElement>(`input[formControlName="${name}"]`)
        ?? element.querySelectorAll<HTMLInputElement>('input[type="number"]')[name === 'amount' ? 0 : 1];
      const select = spyOn(input, 'select').and.callThrough();
      input.focus();
      expect(select).toHaveBeenCalled();
    }
  });

  it('highlights only the trade being edited until editing ends', () => {
    for (const note of ['第一筆', '第二筆']) {
      component.form.setValue({ date: '2026-12-01', amount: 10, shares: 1, note });
      component.save();
    }
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const edit = (index: number) => {
      element.querySelectorAll<HTMLButtonElement>('tbody tr button:first-child')[index].click();
      fixture.detectChanges();
    };
    edit(1);
    expect(element.querySelectorAll('tbody tr.editing').length).toBe(1);
    expect(component.form.controls.note.value).toBe('第一筆');
    edit(0);
    expect(element.querySelectorAll('tbody tr.editing').length).toBe(1);
    expect(component.form.controls.note.value).toBe('第二筆');
    element.querySelector<HTMLButtonElement>('form button[type="button"]')!.click();
    fixture.detectChanges();
    expect(element.querySelector('tbody tr.editing')).toBeNull();
    edit(0);
    component.save();
    fixture.detectChanges();
    expect(element.querySelector('tbody tr.editing')).toBeNull();
  });

  it('saves zero and decimal prices and rejects negative prices', () => {
    for (const amount of [0, 0.005, 12.34]) {
      component.form.setValue({ date: '2026-12-01', amount, shares: 10, note: '' });
      component.save();
    }
    expect(component.trades().map(trade => trade.amount)).toEqual([12.34, 0.005, 0]);
    component.form.setValue({ date: '2026-12-01', amount: -0.01, shares: 10, note: '' });
    component.save();
    expect(component.trades().length).toBe(3);
    expect(component.form.controls.amount.invalid).toBeTrue();
  });

  it('rejects fractional shares', () => {
    component.form.setValue({ date: '2026-12-01', amount: 0, shares: 1.5, note: '' });
    component.save();
    expect(component.trades()).toEqual([]);
    expect(component.form.invalid).toBeTrue();
  });

  it('shows the validation message only after an invalid submission', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.validation-message.visible')).toBeNull();
    component.form.controls.shares.markAsTouched();
    fixture.detectChanges();
    expect(element.querySelector('.validation-message.visible')).toBeNull();
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();
    expect(element.querySelector('.validation-message.visible')?.textContent).toContain('正整數股數');
    component.cancel();
    fixture.detectChanges();
    expect(element.querySelector('.validation-message.visible')).toBeNull();
  });
});

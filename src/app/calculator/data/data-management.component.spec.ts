import { TestBed } from '@angular/core/testing';
import { DataManagementComponent, formatStorageSize } from './data-management.component';

describe('DataManagementComponent', () => {
  const key = 'data-management-test-key';

  afterEach(() => localStorage.removeItem(key));

  it('formats sizes using B, K, M and G', () => {
    expect(formatStorageSize(0)).toBe('0 B');
    expect(formatStorageSize(1023)).toBe('1023 B');
    expect(formatStorageSize(1024)).toBe('1.0 K');
    expect(formatStorageSize(1536)).toBe('1.5 K');
    expect(formatStorageSize(1024 ** 2)).toBe('1.0 M');
    expect(formatStorageSize(1024 ** 3)).toBe('1.0 G');
  });

  it('shows the UTF-8 value size with the appropriate unit', async () => {
    localStorage.setItem(key, 'x'.repeat(1600000));
    await TestBed.configureTestingModule({ declarations: [DataManagementComponent] }).compileComponents();
    const fixture = TestBed.createComponent(DataManagementComponent);
    fixture.detectChanges();
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLTableRowElement>('tbody tr');
    const row = Array.from(rows).find(item => item.cells[0].textContent?.trim() === key);
    expect(row?.cells[2].textContent?.trim()).toBe('1.5 M');
    localStorage.setItem(key, '台股');
    fixture.componentInstance.refresh();
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(row?.cells[2].textContent?.trim()).toBe('6 B');
  });

  it('shows descriptions for known keys and leaves unknown descriptions blank', async () => {
    const knownKey = 'tw-favorite-portfolios';
    const previous = localStorage.getItem(knownKey);
    localStorage.setItem(knownKey, 'private');
    localStorage.setItem(key, 'private');
    try {
      await TestBed.configureTestingModule({ declarations: [DataManagementComponent] }).compileComponents();
      const fixture = TestBed.createComponent(DataManagementComponent);
      fixture.detectChanges();
      const rows = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLTableRowElement>('tbody tr'));
      const cellsFor = (name: string) => Array.from(rows.find(row => row.cells[0].textContent?.trim() === name)!.cells)
        .map(cell => cell.textContent?.trim());
      expect(cellsFor(knownKey)[1]).toBe('台股-我的最愛分類(投資組合)');
      expect(cellsFor(key)[1]).toBe('');
    } finally {
      if (previous === null) localStorage.removeItem(knownKey);
      else localStorage.setItem(knownKey, previous);
    }
  });

  it('describes trade storage as 交易記錄', async () => {
    const tradeKey = 'tw-stock-trades';
    const previous = localStorage.getItem(tradeKey);
    localStorage.setItem(tradeKey, '{}');
    try {
      await TestBed.configureTestingModule({ declarations: [DataManagementComponent] }).compileComponents();
      const fixture = TestBed.createComponent(DataManagementComponent);
      fixture.detectChanges();
      const rows = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLTableRowElement>('tbody tr'));
      const row = rows.find(item => item.cells[0].textContent?.trim() === tradeKey);
      expect(row?.cells[1].textContent?.trim()).toBe('交易記錄');
    } finally {
      if (previous === null) localStorage.removeItem(tradeKey);
      else localStorage.setItem(tradeKey, previous);
    }
  });

  it('downloads JSON and text without changing their contents', async () => {
    await TestBed.configureTestingModule({ declarations: [DataManagementComponent] }).compileComponents();
    const component = TestBed.createComponent(DataManagementComponent).componentInstance;
    const blobs: Blob[] = [];
    const names: string[] = [];
    spyOn(URL, 'createObjectURL').and.callFake(blob => {
      blobs.push(blob as Blob);
      return 'blob:test';
    });
    spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    localStorage.setItem(key, '{"n":9007199254740993}');
    component.exportKey(key);
    localStorage.setItem(key, 'plain text');
    component.exportKey(key);
    expect(names).toEqual([key + '.json', key + '.txt']);
    expect(await blobs[0].text()).toBe('{"n":9007199254740993}');
    expect(await blobs[1].text()).toBe('plain text');
  });

  it('imports valid files and preserves existing data on invalid or canceled imports', async () => {
    await TestBed.configureTestingModule({ declarations: [DataManagementComponent] }).compileComponents();
    const component = TestBed.createComponent(DataManagementComponent).componentInstance;
    await component.importFile(new File(['{"value":1}'], key + '.json'));
    expect(localStorage.getItem(key)).toBe('{"value":1}');
    spyOn(window, 'confirm').and.returnValues(false, true);
    await component.importFile(new File(['{'], key + '.json'));
    expect(component.error).toContain('JSON');
    expect(localStorage.getItem(key)).toBe('{"value":1}');
    await component.importFile(new File(['{"value":2}'], key + '.json'));
    expect(localStorage.getItem(key)).toBe('{"value":1}');
    await component.importFile(new File(['{"value":3}'], 'backup.json'), key);
    expect(localStorage.getItem(key)).toBe('{"value":3}');
    expect(component.status).toContain(key);
  });

  it('lists keys without showing values and deletes after confirmation', async () => {
    localStorage.setItem(key, 'private-value');
    await TestBed.configureTestingModule({ declarations: [DataManagementComponent] }).compileComponents();
    const fixture = TestBed.createComponent(DataManagementComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain(key);
    expect(element.textContent).not.toContain('private-value');
    spyOn(window, 'confirm').and.returnValues(false, true);
    fixture.componentInstance.deleteKey(key);
    expect(localStorage.getItem(key)).toBe('private-value');
    fixture.componentInstance.deleteKey(key);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(localStorage.getItem(key)).toBeNull();
    expect(element.textContent).not.toContain(key);
  });
});

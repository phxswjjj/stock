import { TestBed } from '@angular/core/testing';
import { DataManagementComponent } from './data-management.component';

describe('DataManagementComponent', () => {
  const key = 'data-management-test-key';

  afterEach(() => localStorage.removeItem(key));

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

import { Component, HostListener, inject } from '@angular/core';
import { isKnownStorageKey, StorageKeyDescriptionService } from './storage-key-description.service';
import { FavoriteQuotesService } from '../../query/favorite-quotes.service';
import { validateStorageImport } from './storage-import';

const sizeFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

export function formatStorageSize(bytes: number): string {
  const units = ['B', 'K', 'M', 'G'];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${unit === 0 ? size : sizeFormatter.format(size)} ${units[unit]}`;
}

@Component({
  standalone: false,
  selector: 'app-data-management',
  templateUrl: './data-management.component.html',
  styleUrls: ['./data-management.component.css']
})
export class DataManagementComponent {
  readonly descriptions = inject(StorageKeyDescriptionService);
  readonly isKnownKey = isKnownStorageKey;
  private readonly favorites = inject(FavoriteQuotesService);
  private readonly encoder = new TextEncoder();
  private importTarget: string | null = null;
  keys: string[] = [];
  sizes = new Map<string, string>();
  error = '';
  status = '';
  openActions: string | null = null;

  constructor() {
    this.refresh();
  }

  toggleActions(event: MouseEvent, key: string): void {
    event.stopPropagation();
    this.openActions = this.openActions === key ? null : key;
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  closeActions(): void {
    this.openActions = null;
  }

  @HostListener('window:storage')
  refresh(): void {
    try {
      this.keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index))
        .filter((key): key is string => key !== null).sort();
      this.sizes = new Map(this.keys.map(key => [
        key, formatStorageSize(this.encoder.encode(localStorage.getItem(key) ?? '').byteLength)
      ]));
      this.error = '';
    } catch {
      this.keys = [];
      this.sizes.clear();
      this.error = '無法讀取 localStorage。';
    }
  }

  exportKey(key: string): void {
    try {
      const value = localStorage.getItem(key);
      if (value === null) {
        this.refresh();
        this.error = '此 key 的資料已不存在。';
        return;
      }
      let extension = 'txt';
      try {
        JSON.parse(value);
        extension = 'json';
      } catch {}
      const url = URL.createObjectURL(new Blob([value], {
        type: extension === 'json' ? 'application/json' : 'text/plain'
      }));
      const link = document.createElement('a');
      link.href = url;
      link.download = (key.replace(/[<>:"/\\|?*]/g, '_') || 'localStorage') + '.' + extension;
      try {
        link.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      this.error = '';
    } catch {
      this.error = '無法匯出資料。';
    }
  }

  chooseImport(input: HTMLInputElement, key: string | null = null): void {
    if (key !== null && !this.isKnownKey(key)) return;
    this.importTarget = key;
    input.value = '';
    input.click();
  }

  async onImportSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const target = this.importTarget;
    input.value = '';
    this.importTarget = null;
    if (file) await this.importFile(file, target);
  }

  async importFile(file: File, target: string | null = null): Promise<void> {
    this.error = '';
    this.status = '';
    const match = /^(.*)\.(json|txt)$/i.exec(file.name);
    if (!match || (!target && !match[1])) {
      this.error = '請選擇檔名包含 Key 的 JSON 或 TXT 檔案。';
      return;
    }
    const key = target ?? match[1];
    if (!this.isKnownKey(key)) {
      this.error = '此 Key 不允許匯入。';
      return;
    }
    try {
      const text = await file.text();
      validateStorageImport(key, text, match[2].toLowerCase());
      if (localStorage.getItem(key) !== null && !window.confirm(`確定覆寫「${key}」的資料嗎？`)) return;
      localStorage.setItem(key, text);
      if (key === 'tw-favorite-quotes' || key === 'tw-favorite-portfolios') this.favorites.reloadFromStorage();
      this.refresh();
      if (!this.error) this.status = `已匯入「${key}」。`;
    } catch (error) {
      this.error = error instanceof Error ? error.message : '無法匯入資料。';
    }
  }

  deleteKey(key: string): void {
    if (!window.confirm('確定要刪除「' + key + '」的資料嗎？')) return;
    try {
      localStorage.removeItem(key);
      if (key === 'tw-favorite-quotes' || key === 'tw-favorite-portfolios') this.favorites.reloadFromStorage();
      this.refresh();
    } catch {
      this.error = '無法刪除資料。';
    }
  }
}

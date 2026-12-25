import { Component, HostListener, inject } from '@angular/core';
import { StorageKeyDescriptionService } from './storage-key-description.service';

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
  private readonly encoder = new TextEncoder();
  keys: string[] = [];
  sizes = new Map<string, string>();
  error = '';

  constructor() {
    this.refresh();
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

  deleteKey(key: string): void {
    if (!window.confirm('確定要刪除「' + key + '」的資料嗎？')) return;
    try {
      localStorage.removeItem(key);
      this.refresh();
    } catch {
      this.error = '無法刪除資料。';
    }
  }
}

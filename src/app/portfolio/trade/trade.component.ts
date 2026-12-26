import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Trade } from './trade';
import { TradeService } from './trade.service';

function today(): string {
  const date = new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

@Component({
  standalone: false,
  selector: 'app-trade',
  templateUrl: './trade.component.html',
  styleUrls: ['./trade.component.css']
})
export class TradeComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(TradeService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  readonly code = signal('');
  readonly name = signal('');
  readonly category = signal<string | null>(null);
  readonly trades = signal<Trade[]>([]);
  readonly editing = signal<string | null>(null);
  readonly submitted = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    date: [today(), Validators.required],
    amount: [0, [Validators.required, Validators.min(0)]],
    shares: [0, [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]],
    note: ['']
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.code.set(params.get('code') ?? '');
      this.name.set(this.route.snapshot.queryParamMap.get('name') ?? this.code());
      this.category.set(this.route.snapshot.queryParamMap.get('category'));
      this.cancel();
      this.reload();
    });
  }

  selectContents(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }

  save(): void {
    if (this.form.invalid) {
      this.submitted.set(true);
      this.form.markAllAsTouched();
      return;
    }
    const input = this.form.getRawValue();
    const id = this.editing();
    try {
      if (id) this.service.update(this.code(), id, input);
      else this.service.add(this.code(), input);
      this.cancel();
      this.reload();
    } catch {
      this.error.set('無法儲存交易明細，請確認瀏覽器儲存空間。');
    }
  }

  edit(trade: Trade): void {
    this.submitted.set(false);
    this.editing.set(trade.id);
    this.form.setValue({ date: trade.date, amount: trade.amount, shares: trade.shares, note: trade.note });
    this.error.set('');
  }

  cancel(): void {
    this.submitted.set(false);
    this.editing.set(null);
    this.form.reset({ date: today(), amount: 0, shares: 0, note: '' });
    this.error.set('');
  }

  remove(trade: Trade): void {
    if (!window.confirm('確定刪除此筆交易明細？')) return;
    try {
      this.service.remove(this.code(), trade.id);
      if (this.editing() === trade.id) this.cancel();
      this.reload();
    } catch {
      this.error.set('無法刪除交易明細，請確認瀏覽器儲存空間。');
    }
  }

  private reload(): void {
    try {
      this.trades.set(this.service.list(this.code()));
      this.error.set('');
    } catch {
      this.trades.set([]);
      this.error.set('無法讀取交易明細，請確認瀏覽器儲存資料。');
    }
  }
}

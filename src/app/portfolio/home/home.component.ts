import { AfterViewInit, Component, computed, ElementRef, HostListener, inject, OnDestroy, QueryList, signal, ViewChild, ViewChildren } from '@angular/core';
import { Subscription } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { FavoriteQuotesService } from '../../query/favorite-quotes.service';
import { MarketQuote, MarketQuoteService } from '../../query/market-quote.service';
import { Portfolio } from '../portfolio';
import { catchError, of } from 'rxjs';
import { isNonStock } from '../../query/stock-type';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  standalone: false,
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('portfolioItems') private portfolioItems?: ElementRef<HTMLElement>;
  @ViewChildren('portfolioButton') private portfolioButtons!: QueryList<ElementRef<HTMLButtonElement>>;
  private resizeObserver?: ResizeObserver;
  private buttonsSubscription?: Subscription;
  readonly collapsedMenu = signal(false);
  readonly menuOpen = signal(false);
  readonly activePortfolio = computed(() => this.visiblePortfolios().find(item => item.id === this.activePortfolioId()));
  @ViewChild('newPortfolioForm') private newPortfolioForm?: ElementRef<HTMLFormElement>;
  private nameInput?: ElementRef<HTMLInputElement>;

  @ViewChild('portfolioNameInput')
  set portfolioNameInput(input: ElementRef<HTMLInputElement> | undefined) {
    this.nameInput = input;
    input?.nativeElement.focus();
  }

  readonly isNonStock = isNonStock;
  private readonly favorites = inject(FavoriteQuotesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly portfolios = computed(() => this.favorites.listPortfolios());
  private readonly quotes = toSignal(
    inject(MarketQuoteService).getQuotes().pipe(catchError(() => of([]))),
    { initialValue: [] }
  );
  readonly selectedPortfolioId = signal(this.route.snapshot.queryParamMap.get('category') ?? 'uncategorized');
  readonly categoryOptions = computed(() => [
    new Portfolio('uncategorized', '未分類'),
    ...this.portfolios().map(portfolio => new Portfolio(portfolio.id, portfolio.name))
  ]);
  readonly visiblePortfolios = computed(() => {
    const favorites = this.favorites.list();
    const [uncategorized, ...categorized] = this.categoryOptions();
    return [uncategorized, ...categorized.filter(portfolio =>
      favorites.some(favorite => favorite.portfolioIds.includes(portfolio.id)))];
  });
  readonly activePortfolioId = computed(() => {
    const available = this.visiblePortfolios();
    return available.some(portfolio => portfolio.id === this.selectedPortfolioId())
      ? this.selectedPortfolioId() : available[0]?.id;
  });
  readonly visibleQuotes = computed(() => {
    const selectedId = this.activePortfolioId();
    if (!selectedId) return [];
    const codes = new Set(this.favorites.list()
      .filter(favorite => selectedId === 'uncategorized'
        ? favorite.portfolioIds.length === 0 : favorite.portfolioIds.includes(selectedId))
      .map(favorite => favorite.code));
    return this.quotes().filter(quote => codes.has(quote.code));
  });
  readonly pendingFavoriteCode = signal<string | null>(null);
  readonly draftPortfolioName = signal('');
  readonly isDropTarget = signal(false);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.selectedPortfolioId.set(params.get('category') ?? 'uncategorized');
    });
  }

  ngAfterViewInit(): void {
    const items = this.portfolioItems?.nativeElement;
    if (!items || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(items).columnGap) || 0;
      const buttons = this.portfolioButtons.toArray().map(button => button.nativeElement);
      const width = buttons.reduce((total, button) => {
        const style = getComputedStyle(button);
        return total + button.offsetWidth + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
      }, 0) + Math.max(0, buttons.length - 1) * gap;
      const collapsed = width > items.clientWidth + 1;
      this.collapsedMenu.set(collapsed);
      if (!collapsed) this.menuOpen.set(false);
    };
    this.resizeObserver = new ResizeObserver(measure);
    const observeButtons = () => {
      this.resizeObserver!.disconnect();
      this.resizeObserver!.observe(items);
      this.portfolioButtons.forEach(button => this.resizeObserver!.observe(button.nativeElement));
    };
    observeButtons();
    this.buttonsSubscription = this.portfolioButtons.changes.subscribe(observeButtons);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.buttonsSubscription?.unsubscribe();
  }

  selectPortfolio(id: string): void {
    this.menuOpen.set(false);
    this.selectedPortfolioId.set(id);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: id },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  count(portfolioId: string): number {
    return this.favorites.list().filter(favorite => portfolioId === 'uncategorized'
      ? favorite.portfolioIds.length === 0 : favorite.portfolioIds.includes(portfolioId)).length;
  }

  trackByCode(_index: number, quote: MarketQuote): string {
    return quote.code;
  }

  allowDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDropTarget.set(true);
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = event.dataTransfer.types.includes('application/x-stock-portfolio-id')
        ? 'move' : 'copy';
    }
  }

  startFavoriteDrag(event: DragEvent, code: string): void {
    event.dataTransfer?.setData('text/plain', code);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
  }

  startPortfolioDrag(event: DragEvent, portfolioId: string): void {
    event.dataTransfer?.setData('application/x-stock-portfolio-id', portfolioId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  dropFavorite(event: DragEvent): void {
    event.preventDefault();
    this.isDropTarget.set(false);
    const sourcePortfolioId = event.dataTransfer?.getData('application/x-stock-portfolio-id');
    const target = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-portfolio-id]') : null;
    const targetPortfolioId = target?.dataset['portfolioId'];
    if (sourcePortfolioId && targetPortfolioId && sourcePortfolioId !== targetPortfolioId) {
      this.favorites.mergePortfolios(sourcePortfolioId, targetPortfolioId);
      this.selectPortfolio(targetPortfolioId);
      return;
    }

    const code = event.dataTransfer?.getData('text/plain');
    if (!code || !this.favorites.has(code)) return;
    if (targetPortfolioId) {
      this.favorites.addToPortfolio(code, targetPortfolioId);
      this.selectPortfolio(targetPortfolioId);
      return;
    }
    this.pendingFavoriteCode.set(code);
    this.draftPortfolioName.set('');
    this.nameInput?.nativeElement.focus();
  }

  createPortfolioForDraggedFavorite(): void {
    const code = this.pendingFavoriteCode();
    const name = this.draftPortfolioName().trim();
    if (!code || !name) return;
    const portfolio = this.favorites.getOrCreatePortfolio(name);
    this.favorites.addToPortfolio(code, portfolio.id);
    this.selectPortfolio(portfolio.id);
    this.pendingFavoriteCode.set(null);
    this.draftPortfolioName.set('');
  }

  cancelPortfolioCreation(): void {
    this.pendingFavoriteCode.set(null);
    this.draftPortfolioName.set('');
  }

  @HostListener('document:click', ['$event'])
  cancelPortfolioCreationOnOutsideClick(event: MouseEvent): void {
    if (!this.pendingFavoriteCode()) return;
    if (event.target instanceof Node && this.newPortfolioForm?.nativeElement.contains(event.target)) return;
    this.cancelPortfolioCreation();
  }

  leaveDropTarget(event: DragEvent): void {
    if (!event.currentTarget || !event.relatedTarget
      || !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) {
      this.isDropTarget.set(false);
    }
  }

  @HostListener('document:dragover', ['$event'])
  allowDeleteDrop(event: DragEvent): void {
    const sourcePortfolioId = event.dataTransfer?.types.includes('application/x-stock-portfolio-id');
    if (!sourcePortfolioId) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  @HostListener('document:drop', ['$event'])
  deletePortfolioOutsideCategoryArea(event: DragEvent): void {
    const portfolioId = event.dataTransfer?.getData('application/x-stock-portfolio-id');
    if (!portfolioId) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('.list-portfolio')) return;
    event.preventDefault();
    const portfolio = this.portfolios().find(item => item.id === portfolioId);
    if (!portfolio || !window.confirm(
      `確定刪除「${portfolio.name}」分類？只屬於此分類的最愛會移至未分類，其他分類關聯會保留。`
    )) return;
    this.favorites.deletePortfolio(portfolioId);
  }
}

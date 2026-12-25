import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PortfolioRoutingModule } from './portfolio-routing.module';
import { HomeComponent } from './home/home.component';
import { ItemComponent } from './home/item.component';
import { SummaryComponent } from './summary/summary.component';
import { TradeComponent } from './trade/trade.component';
import { TradeHistoryComponent } from './trade/trade-history.component';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    HomeComponent,
    ItemComponent,
    SummaryComponent,
    TradeComponent,
    TradeHistoryComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PortfolioRoutingModule
  ]
})
export class PortfolioModule { }

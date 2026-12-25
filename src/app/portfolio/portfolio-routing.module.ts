import { HomeComponent } from './home/home.component';
import { TradeComponent } from './trade/trade.component';
import { NgModule } from '@angular/core';
import { Route, RouterModule, Routes } from '@angular/router';

const homeRoute: Route = {
  path: 'portfolio', component: HomeComponent,
  data: {
    display: '投資組合',
    sort: 0,
  }
}

const routes: Routes = [
  homeRoute,
  { path: 'portfolio/trade/:code', component: TradeComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PortfolioRoutingModule { }

import { DataManagementComponent } from './data/data-management.component';
import { NgModule } from '@angular/core';
import { Route, RouterModule, Routes } from '@angular/router';

const dataManagementRoute: Route = {
  path: 'data-management', component: DataManagementComponent,
  data: {
    display: '資料管理',
    sort: 2,
  }
};

const homeRoute: Route = {
  path: 'calc',
  children: [dataManagementRoute],
  data: {
    display: '工具',
    sort: 1,
    isDir: true,
  }
};
const routes: Routes = [homeRoute];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CalculatorRoutingModule { }

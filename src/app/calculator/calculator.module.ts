import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CalculatorRoutingModule } from './calculator-routing.module';
import { DdmComponent } from './ddm/ddm.component';
import { DataManagementComponent } from './data/data-management.component';


@NgModule({
  declarations: [
    DdmComponent,
    DataManagementComponent
  ],
  imports: [
    CommonModule,
    CalculatorRoutingModule
  ]
})
export class CalculatorModule { }

import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AngularFibonacciComponent } from './pages/angular-fibonacci/angular-fibonacci.component';
import { TechnicalTestComponent } from './pages/technical-test/technical-test.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Prueba técnica Dinahosting · Angular' },
  { path: 'angular', component: AngularFibonacciComponent, title: 'Ejercicio 1 · Fibonacci en Angular' },
  { path: 'prueba-tecnica', component: TechnicalTestComponent, title: 'Prueba técnica completa' },
  { path: '**', redirectTo: '' }
];

import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  FibonacciCalculationResult,
  FibonacciEngineService
} from '../../core/fibonacci/services/fibonacci-engine.service';

interface PresetOption {
  label: string;
  start: string;
  end: string;
}

@Component({
  selector: 'app-angular-fibonacci',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './angular-fibonacci.component.html',
  styleUrl: './angular-fibonacci.component.scss'
})
export class AngularFibonacciComponent {
  private readonly fb = inject(FormBuilder);
  private readonly engine = inject(FibonacciEngineService);

  readonly presets: PresetOption[] = [
    {
      label: 'Junio 2026 (UTC)',
      start: '2026-06-01 00:00:00',
      end: '2026-06-30 23:59:59'
    },
    {
      label: 'Sintético ts:0 → ts:21',
      start: 'ts:0',
      end: 'ts:21'
    },
    {
      label: 'Rango invertido ts:13 → ts:5',
      start: 'ts:13',
      end: 'ts:5'
    },
    {
      label: 'BigInt extremo F(100)',
      start: 'ts:354224848179261915070',
      end: 'ts:354224848179261915080'
    }
  ];

  readonly form = this.fb.nonNullable.group({
    startDate: ['2026-06-01 00:00:00', [Validators.required, Validators.maxLength(260)]],
    endDate: ['2026-06-30 23:59:59', [Validators.required, Validators.maxLength(260)]]
  });

  readonly result = signal<FibonacciCalculationResult | null>(null);
  readonly errorMessage = signal<string>('');
  readonly showJson = signal<boolean>(false);

  readonly formattedJson = computed(() => {
    const current = this.result();
    return current ? JSON.stringify(current.jsonReport, null, 4) : '';
  });

  constructor() {
    this.calculate();
  }

  applyPreset(preset: PresetOption): void {
    this.form.setValue({
      startDate: preset.start,
      endDate: preset.end
    });
    this.calculate();
  }

  toggleJson(): void {
    this.showJson.update((value) => !value);
  }

  calculate(): void {
    this.errorMessage.set('');

    try {
      const { startDate, endDate } = this.form.getRawValue();
      const computedResult = this.engine.calculate(startDate, endDate);
      this.result.set(computedResult);
    } catch (error) {
      this.result.set(null);
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Se ha producido un error no esperado.'
      );
    }
  }
}

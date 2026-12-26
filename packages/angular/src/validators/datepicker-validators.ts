import { Directive, forwardRef, Input, OnChanges, Provider, SimpleChanges } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_RANGE = /^\d{4}-\d{2}-\d{2} - \d{4}-\d{2}-\d{2}$/;

const getIsoDate = (value: unknown): string | null => {
  if (value instanceof Date) {
    const month = (value.getMonth() + 1).toString().padStart(2, '0');
    const day = value.getDate().toString().padStart(2, '0');

    return `${value.getFullYear()}-${month}-${day}`;
  }

  if (typeof value === 'string' && ISO_DATE.test(value)) {
    return value;
  }

  return null;
};

/** Signal forms also write into `min`/`max`, with the type of the field, which can be a `Date`. */
function toBound(value: unknown): string | null {
  return typeof value === 'string' ? value : getIsoDate(value);
}

const getStartDate = (value: unknown): string | null => {
  if (typeof value === 'string' && ISO_DATE_RANGE.test(value)) {
    return value.split(' - ')[0];
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return getIsoDate((value as { start?: Date | null }).start);
  }

  return getIsoDate(value);
};

const getEndDate = (value: unknown): string | null => {
  if (typeof value === 'string' && ISO_DATE_RANGE.test(value)) {
    return value.split(' - ')[1];
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return getIsoDate((value as { end?: Date | null }).end);
  }

  return getIsoDate(value);
};

const DATEPICKER_MIN_VALIDATOR: Provider = {
  provide: NG_VALIDATORS,
  useExisting: forwardRef(() => UmDatepickerMinValidator),
  multi: true,
};

/**
 * Validator directive for the `min` bound of `u-datepicker`/`u-range-datepicker`.
 * Declaring `min` as an input keeps the binding from reaching the element, so the
 * directive re-reflects it via `attr.min` to keep the calendar constrained.
 * On a range value, `min` validates the range start.
 */
@Directive({
  selector:
    'u-datepicker[min][formControlName],u-datepicker[min][formControl],u-datepicker[min][formField],u-datepicker[min][ngModel],' +
    'u-range-datepicker[min][formControlName],u-range-datepicker[min][formControl],u-range-datepicker[min][formField],u-range-datepicker[min][ngModel]',
  providers: [DATEPICKER_MIN_VALIDATOR],
  host: { '[attr.min]': 'min ?? null' },
  standalone: false,
})
export class UmDatepickerMinValidator implements Validator, OnChanges {
  @Input({ transform: toBound }) min: string | null = null;

  private _onChange?: () => void;

  ngOnChanges(changes: SimpleChanges): void {
    if ('min' in changes) {
      this._onChange?.();
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || !this.min || !ISO_DATE.test(this.min)) {
      return null;
    }

    const start = getStartDate(value);

    if (!start || start >= this.min) {
      return null;
    }

    return { min: { min: this.min, actual: value } };
  }

  registerOnValidatorChange(fn: () => void): void {
    this._onChange = fn;
  }
}

const DATEPICKER_MAX_VALIDATOR: Provider = {
  provide: NG_VALIDATORS,
  useExisting: forwardRef(() => UmDatepickerMaxValidator),
  multi: true,
};

/**
 * Validator directive for the `max` bound of `u-datepicker`/`u-range-datepicker`.
 * Declaring `max` as an input keeps the binding from reaching the element, so the
 * directive re-reflects it via `attr.max` to keep the calendar constrained.
 * On a range value, `max` validates the range end.
 */
@Directive({
  selector:
    'u-datepicker[max][formControlName],u-datepicker[max][formControl],u-datepicker[max][formField],u-datepicker[max][ngModel],' +
    'u-range-datepicker[max][formControlName],u-range-datepicker[max][formControl],u-range-datepicker[max][formField],u-range-datepicker[max][ngModel]',
  providers: [DATEPICKER_MAX_VALIDATOR],
  host: { '[attr.max]': 'max ?? null' },
  standalone: false,
})
export class UmDatepickerMaxValidator implements Validator, OnChanges {
  @Input({ transform: toBound }) max: string | null = null;

  private _onChange?: () => void;

  ngOnChanges(changes: SimpleChanges): void {
    if ('max' in changes) {
      this._onChange?.();
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || !this.max || !ISO_DATE.test(this.max)) {
      return null;
    }

    const end = getEndDate(value);

    if (!end || end <= this.max) {
      return null;
    }

    return { max: { max: this.max, actual: value } };
  }

  registerOnValidatorChange(fn: () => void): void {
    this._onChange = fn;
  }
}

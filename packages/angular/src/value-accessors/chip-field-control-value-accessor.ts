import { ControlValueAccessor, DefaultValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Directive, ElementRef, forwardRef, Provider, Renderer2, inject } from '@angular/core';
import { ChipField } from '@universal-material/web';

const CHIP_FIELD_VALUE_ACCESSOR: Provider = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => UmChipFieldControlValueAccessor),
  multi: true,
};

@Directive({
  selector: 'u-chip-field[ngModel],u-chip-field[formControlName],u-chip-field[formControl],u-chip-field[formField]',
  providers: [CHIP_FIELD_VALUE_ACCESSOR],
  host: {
    '(change)': '_handleChange($any($event).target.value)',
  },
  standalone: false,
})
export class UmChipFieldControlValueAccessor implements ControlValueAccessor {
  private _renderer = inject(Renderer2);
  private _elementRef = inject<ElementRef<ChipField>>(ElementRef);


  onChange = (_: any) => {};
  onTouched = () => {};

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  // The element adds and removes chips in place, so it works on its own copy of the array, and the form gets another:
  // signal forms only notice the change when the reference is new.
  writeValue(obj: any): void {
    this._elementRef.nativeElement.value = [...(obj ?? [])];
  }

  protected setProperty(key: string, value: any): void {
    this._renderer.setProperty(this._elementRef.nativeElement, key, value);
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  registerOnChange(fn: (_: any) => {}): void {
    this.onChange = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.setProperty('disabled', isDisabled);
  }

  _handleChange(value: any[] | null) {
    this.onChange(value ? [...value] : value);
  }
}

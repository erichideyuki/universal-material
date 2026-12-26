import '@universal-material/web';

import { Component, CUSTOM_ELEMENTS_SCHEMA, Directive, forwardRef, inject, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';

import { UmDatepickerMaxValidator, UmDatepickerMinValidator } from '../validators/datepicker-validators';
import { UmCheckControlValueAccessor } from './check-control-value-accessor';
import { UmChipFieldControlValueAccessor } from './chip-field-control-value-accessor';
import { UmDatepickerControlValueAccessor } from './datepicker-control-value-accessor';
import { UmDefaultControlValueAccessor } from './default-control-value-accessor';
import { UmRadioControlValueAccessor } from './radio-control-value-accessor';
import { UmSelectControlValueAccessor } from './select-control-value-accessor';
import { UmSliderControlValueAccessor } from './slider-control-value-accessor';
import { UmTypeaheadControlValueAccessor } from './typeahead-control-value-accessor';

/**
 * Stands in for the `FormField` directive of `@angular/forms/signals`, which only exists from Angular 21 on.
 * It finds the value accessor the same way: `NG_VALUE_ACCESSOR` on the host, else the one assigned to `NgControl`.
 */
@Directive({
  selector: '[formField]',
  providers: [{ provide: NgControl, useExisting: forwardRef(() => FormFieldStub) }],
  standalone: false,
})
class FormFieldStub extends NgControl {
  readonly control: AbstractControl | null = null;
  readonly validators = inject(NG_VALIDATORS, { optional: true, self: true });

  private readonly _accessors = inject(NG_VALUE_ACCESSOR, { optional: true, self: true });

  get accessors(): readonly ControlValueAccessor[] {
    return this._accessors ?? (this.valueAccessor ? [this.valueAccessor] : []);
  }

  viewToModelUpdate(): void {}
}

@Component({ template: '', standalone: false })
class HostComponent {}

const render = async (template: string): Promise<FormFieldStub> => {
  TestBed.configureTestingModule({
    declarations: [
      HostComponent,
      FormFieldStub,
      UmCheckControlValueAccessor,
      UmChipFieldControlValueAccessor,
      UmDatepickerControlValueAccessor,
      UmDatepickerMaxValidator,
      UmDatepickerMinValidator,
      UmDefaultControlValueAccessor,
      UmRadioControlValueAccessor,
      UmSelectControlValueAccessor,
      UmSliderControlValueAccessor,
      UmTypeaheadControlValueAccessor,
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
  });
  TestBed.overrideTemplate(HostComponent, template);

  const element = TestBed.createComponent(HostComponent).debugElement.children[0];
  await element.nativeElement.updateComplete;

  return element.injector.get(FormFieldStub);
};

describe('value accessors with [formField]', () => {
  const accessors: Record<string, Type<ControlValueAccessor>> = {
    'u-text-field': UmDefaultControlValueAccessor,
    'u-text-area': UmDefaultControlValueAccessor,
    'u-search': UmDefaultControlValueAccessor,
    'u-checkbox': UmCheckControlValueAccessor,
    'u-switch': UmCheckControlValueAccessor,
    'u-checkbox-list-item': UmCheckControlValueAccessor,
    'u-switch-list-item': UmCheckControlValueAccessor,
    'u-radio': UmRadioControlValueAccessor,
    'u-radio-list-item': UmRadioControlValueAccessor,
    'u-select': UmSelectControlValueAccessor,
    'u-slider': UmSliderControlValueAccessor,
    'u-typeahead': UmTypeaheadControlValueAccessor,
    'u-chip-field': UmChipFieldControlValueAccessor,
    'u-datepicker': UmDatepickerControlValueAccessor,
    'u-range-datepicker': UmDatepickerControlValueAccessor,
  };

  for (const [tag, accessor] of Object.entries(accessors)) {
    it(`gives <${tag}> exactly one accessor`, async () => {
      const formField = await render(`<${tag} formField></${tag}>`);

      expect(formField.accessors.length).toBe(1);
      expect(formField.accessors[0]).toBeInstanceOf(accessor);
    });
  }

  for (const tag of ['u-datepicker', 'u-range-datepicker']) {
    it(`keeps the min and max validators of <${tag}>`, async () => {
      const formField = await render(`<${tag} formField min="2024-01-10" max="2024-01-20"></${tag}>`);

      expect(formField.validators?.length).toBe(2);
    });
  }
});

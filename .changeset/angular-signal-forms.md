---
"@universal-material/angular": patch
---

Support Angular signal forms (`@angular/forms/signals`, Angular 21.1+): the value accessors and the datepicker `min`/`max` validators now also match `[formField]`, so `u-text-field`, `u-text-area`, `u-search`, `u-checkbox`, `u-switch`, `u-radio`, their list items, `u-select`, `u-slider`, `u-typeahead`, `u-chip-field`, `u-datepicker` and `u-range-datepicker` can be bound to a field. Before, Angular rejected them with `NG01914: invalid [formField] directive host`. The value and the disabled state follow the field; `invalid`, `required` and `readOnly` stay with the template. The `min`/`max` of the datepickers only add an error to the field from Angular 22 on.

`UmDatepickerMinValidator`/`UmDatepickerMaxValidator` now also take a `Date`, which is what `minDate()`/`maxDate()` of the schema write into them. `UmChipFieldControlValueAccessor` gives the form a new array on each change and no longer changes the array it received, because signal forms ignore a change that keeps the reference.

If you wrote your own value accessor for `[formField]` on one of these elements, remove it: Angular refuses two on the same element.

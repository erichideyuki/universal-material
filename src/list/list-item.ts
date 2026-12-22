import { html, HTMLTemplateResult, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import { mixinCompact } from '../shared/compact-mixin.js';
import { styles } from './list-item.styles.js';

import '../ripple/ripple.js';

@customElement('u-list-item')
export class ListItem extends mixinCompact(LitElement) {
  static override styles = styles;

  readonly #ownAttributes = new Set<string>();

  /**
   * Whether the list item is interactive: renders a ripple, receives focus,
   * is activated by Enter and Space (dispatching `click`) and is exposed as a
   * button. Set `role` on the element to change the role (`link` is activated
   * by Enter only) and `tabindex` to change the focus behavior. Inside an `a`,
   * `button` or `label` only the ripple applies, as the ancestor is the control.
   */
  @property({ type: Boolean, reflect: true }) selectable = false;

  /**
   * Whether the row is in the selected (active) state. Paints the M3 selected
   * container (`secondary-container` / `on-secondary-container`) so the row
   * reads as the current choice in a list-detail or navigation list. Purely
   * visual — pair it with your own click handling (and `selectable` for the
   * ripple/hover state layer).
   */
  @property({ type: Boolean, reflect: true }) selected = false;

  /**
   * Pull the row flush with surrounding content: cancels the inline padding with
   * an equal negative inline margin, so the content lines up with adjacent labels
   * or section headings (the row's state layer bleeds to the container edges).
   */
  @property({ type: Boolean, reflect: true, attribute: 'no-inset' }) noInset = false;

  constructor() {
    super();
    this.addEventListener('keydown', event => this.#handleKeyDown(event));
  }

  override connectedCallback(): void {
    super.connectedCallback();

    if (this.hasUpdated) {
      this.#updateInteraction();
    }
  }

  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    if (changedProperties.has('selectable')) {
      this.#updateInteraction();
    }
  }

  get #isControl(): boolean {
    return this.selectable && !this.closest('a, button, label');
  }

  #updateInteraction(): void {
    const isControl = this.#isControl;

    this.#toggleOwnAttribute('role', 'button', isControl);
    this.#toggleOwnAttribute('tabindex', '0', isControl);
  }

  /** Attributes set by the author are never replaced nor removed. */
  #toggleOwnAttribute(name: string, value: string, active: boolean): void {
    if (active && !this.hasAttribute(name)) {
      this.setAttribute(name, value);
      this.#ownAttributes.add(name);
      return;
    }

    if (!active && this.#ownAttributes.delete(name) && this.getAttribute(name) === value) {
      this.removeAttribute(name);
    }
  }

  #handleKeyDown(event: KeyboardEvent): void {
    // Keys pressed on slotted controls belong to them
    if (event.target !== this || !this.#isControl) {
      return;
    }

    const isActivationKey = event.key === 'Enter' || (event.key === ' ' && this.getAttribute('role') !== 'link');

    if (!isActivationKey) {
      return;
    }

    event.preventDefault();

    if (!event.repeat) {
      this.click();
    }
  }

  override render(): HTMLTemplateResult {
    const ripple = html`<u-ripple></u-ripple>`;

    const containerClasses = classMap({ selectable: this.selectable, selected: this.selected });

    return html`
      <div class="container ${containerClasses}" part="container">
        ${this.selectable ? ripple : nothing}
        <slot name="leading-icon" part="leading"></slot>
        <div class="content" part="content">
          <div class="headline" part="headline">
            <slot></slot>
          </div>
          <div class="supporting-text" part="supporting-text">
            <slot name="supporting-text"></slot>
          </div>
        </div>
        <slot name="trailing-icon" part="trailing"></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'u-list-item': ListItem;
  }
}

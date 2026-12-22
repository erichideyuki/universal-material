import { expect, fixture, html } from '@open-wc/testing';

import { ListItem } from './list-item.js';

suite('u-list-item', () => {
  teardown(() => {
    document.querySelectorAll('u-list-item').forEach((el) => el.remove());
  });

  suite('registration', () => {
    test('is registered as u-list-item', () => {
      expect(customElements.get('u-list-item')).to.equal(ListItem);
    });
  });

  suite('default rendering', () => {
    test('renders the container, content and headline parts', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>Title</u-list-item>`);
      expect(el.shadowRoot!.querySelector('[part="container"]')).to.exist;
      expect(el.shadowRoot!.querySelector('[part="content"]')).to.exist;
      expect(el.shadowRoot!.querySelector('[part="headline"]')).to.exist;
      expect(el.shadowRoot!.querySelector('[part="supporting-text"]')).to.exist;
      expect(el.shadowRoot!.querySelector('[part="leading"]')).to.exist;
      expect(el.shadowRoot!.querySelector('[part="trailing"]')).to.exist;
    });

    test('renders the headline default slot', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>Title</u-list-item>`);
      const headlineSlot = el.shadowRoot!.querySelector('[part="headline"] slot:not([name])') as HTMLSlotElement;
      expect(headlineSlot).to.exist;
      const text = headlineSlot.assignedNodes({ flatten: true })
        .map((n) => n.textContent ?? '').join('').trim();
      expect(text).to.equal('Title');
    });

    test('renders the leading-icon, trailing-icon and supporting-text slots', async () => {
      const el = await fixture<ListItem>(html`<u-list-item></u-list-item>`);
      expect(el.shadowRoot!.querySelector('slot[name="leading-icon"]')).to.exist;
      expect(el.shadowRoot!.querySelector('slot[name="trailing-icon"]')).to.exist;
      expect(el.shadowRoot!.querySelector('slot[name="supporting-text"]')).to.exist;
    });
  });

  suite('selectable property', () => {
    test('defaults to false', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      expect(el.selectable).to.be.false;
      expect(el.hasAttribute('selectable')).to.be.false;
    });

    test('reflects to the selectable attribute', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      el.selectable = true;
      await el.updateComplete;
      expect(el.hasAttribute('selectable')).to.be.true;
    });

    test('does not render a u-ripple when selectable is false', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('u-ripple')).to.be.null;
    });

    test('renders a u-ripple inside the container when selectable is true', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable>x</u-list-item>`);
      await el.updateComplete;
      const ripple = el.shadowRoot!.querySelector('[part="container"] u-ripple');
      expect(ripple).to.exist;
    });

    test('adds the "selectable" class to the container when selectable=true', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable>x</u-list-item>`);
      await el.updateComplete;
      const container = el.shadowRoot!.querySelector<HTMLElement>('[part="container"]')!;
      expect(container.classList.contains('selectable')).to.be.true;
    });

    test('toggling selectable at runtime updates the container and ripple', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      el.selectable = true;
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('u-ripple')).to.exist;

      el.selectable = false;
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('u-ripple')).to.be.null;
    });
  });

  suite('selectable interaction', () => {
    const press = (target: HTMLElement, key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init });
      target.dispatchEvent(event);
      return event;
    };

    const countClicks = (el: HTMLElement): () => number => {
      let clicks = 0;
      el.addEventListener('click', () => clicks++);
      return () => clicks;
    };

    test('is focusable only while selectable', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      expect(el.hasAttribute('tabindex')).to.be.false;

      el.selectable = true;
      await el.updateComplete;
      expect(el.tabIndex).to.equal(0);

      el.selectable = false;
      await el.updateComplete;
      expect(el.hasAttribute('tabindex')).to.be.false;
    });

    test('keeps the tabindex and role set by the author', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable role="link" tabindex="-1">x</u-list-item>`);
      expect(el.getAttribute('tabindex')).to.equal('-1');
      expect(el.getAttribute('role')).to.equal('link');

      el.selectable = false;
      await el.updateComplete;
      expect(el.getAttribute('tabindex')).to.equal('-1');
    });

    test('is exposed as a button only while selectable', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable>x</u-list-item>`);
      expect(el.getAttribute('role')).to.equal('button');
      await expect(el).to.be.accessible();

      el.selectable = false;
      await el.updateComplete;
      expect(el.hasAttribute('role')).to.be.false;
    });

    test('Enter and Space dispatch click', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable>x</u-list-item>`);
      const clicks = countClicks(el);

      expect(press(el, 'Enter').defaultPrevented).to.be.true;
      expect(press(el, ' ').defaultPrevented).to.be.true;
      expect(clicks()).to.equal(2);
    });

    test('a held key dispatches a single click', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable>x</u-list-item>`);
      const clicks = countClicks(el);

      press(el, 'Enter');
      press(el, 'Enter', { repeat: true });
      expect(clicks()).to.equal(1);
    });

    test('Space does not activate a link', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable role="link">x</u-list-item>`);
      const clicks = countClicks(el);

      expect(press(el, ' ').defaultPrevented).to.be.false;
      press(el, 'Enter');
      expect(clicks()).to.equal(1);
    });

    test('ignores keys from slotted controls and from non selectable items', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selectable>x<button slot="trailing-icon">y</button></u-list-item>`);
      const clicks = countClicks(el);

      press(el.querySelector('button')!, 'Enter');
      el.selectable = false;
      await el.updateComplete;
      press(el, 'Enter');
      expect(clicks()).to.equal(0);
    });

    test('leaves the interaction to an ancestor link, button or label', async () => {
      const link = await fixture<HTMLElement>(html`<a href="#x"><u-list-item selectable>x</u-list-item></a>`);
      const label = await fixture<HTMLElement>(html`<label><u-list-item selectable>x</u-list-item></label>`);

      for (const parent of [link, label]) {
        const el = parent.querySelector('u-list-item')!;
        await el.updateComplete;
        expect(el.hasAttribute('role')).to.be.false;
        expect(el.hasAttribute('tabindex')).to.be.false;
        expect(el.shadowRoot!.querySelector('u-ripple')).to.exist;
      }
    });
  });

  suite('selected property', () => {
    test('defaults to false', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      expect(el.selected).to.be.false;
      expect(el.hasAttribute('selected')).to.be.false;
    });

    test('reflects to the selected attribute', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      el.selected = true;
      await el.updateComplete;
      expect(el.hasAttribute('selected')).to.be.true;
    });

    test('adds the "selected" class to the container when selected=true', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selected>x</u-list-item>`);
      await el.updateComplete;
      const container = el.shadowRoot!.querySelector<HTMLElement>('[part="container"]')!;
      expect(container.classList.contains('selected')).to.be.true;
    });

    test('paints a non-transparent container background when selected', async () => {
      const el = await fixture<ListItem>(html`<u-list-item selected>x</u-list-item>`);
      await el.updateComplete;
      const container = el.shadowRoot!.querySelector<HTMLElement>('[part="container"]')!;
      const bg = getComputedStyle(container).backgroundColor;
      expect(bg).to.not.equal('rgba(0, 0, 0, 0)');
    });
  });

  suite('no-inset property', () => {
    test('defaults to false', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      expect(el.noInset).to.be.false;
      expect(el.hasAttribute('no-inset')).to.be.false;
    });

    test('reflects to the no-inset attribute', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      el.noInset = true;
      await el.updateComplete;
      expect(el.hasAttribute('no-inset')).to.be.true;
    });

    test('applies a negative inline margin equal to the inline padding', async () => {
      const el = await fixture<ListItem>(html`<u-list-item no-inset>x</u-list-item>`);
      await el.updateComplete;
      const container = el.shadowRoot!.querySelector<HTMLElement>('[part="container"]')!;
      const style = getComputedStyle(container);
      // default inline padding is 16px -> the margin cancels it on both sides
      expect(style.marginLeft).to.equal('-16px');
      expect(style.marginRight).to.equal('-16px');
    });

    test('has no negative margin without the attribute', async () => {
      const el = await fixture<ListItem>(html`<u-list-item>x</u-list-item>`);
      await el.updateComplete;
      const container = el.shadowRoot!.querySelector<HTMLElement>('[part="container"]')!;
      expect(getComputedStyle(container).marginLeft).to.equal('0px');
    });
  });
});

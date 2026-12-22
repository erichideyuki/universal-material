import { expect, fixture, html, oneEvent } from '@open-wc/testing';

import { IconButton } from './icon-button.js';

const containerOf = (el: IconButton) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part="container"]')!;

suite('u-icon-button', () => {
  teardown(() => {
    document.querySelectorAll('u-icon-button').forEach((el) => el.remove());
  });

  suite('registration', () => {
    test('is registered as u-icon-button', () => {
      expect(customElements.get('u-icon-button')).to.equal(IconButton);
    });
  });

  suite('default rendering', () => {
    test('renders a native <button> by default', async () => {
      const el = await fixture<IconButton>(html`<u-icon-button>i</u-icon-button>`);
      expect(el.shadowRoot!.querySelector('button')).to.exist;
    });

    test('applies the default "standard" and "default" classes', async () => {
      const el = await fixture<IconButton>(html`<u-icon-button>i</u-icon-button>`);
      const container = containerOf(el);
      expect(container.classList.contains('standard')).to.be.true;
      expect(container.classList.contains('default')).to.be.true;
    });
  });

  suite('variant property', () => {
    (['standard', 'filled', 'tonal', 'outlined'] as const).forEach((variant) => {
      test(`applies the "${variant}" class to the container`, async () => {
        const el = await fixture<IconButton>(html`<u-icon-button .variant=${variant}>i</u-icon-button>`);
        expect(containerOf(el).classList.contains(variant)).to.be.true;
      });
    });
  });

  suite('width property', () => {
    (['default', 'narrow', 'wide'] as const).forEach((width) => {
      test(`applies the "${width}" class to the container`, async () => {
        const el = await fixture<IconButton>(html`<u-icon-button .width=${width}>i</u-icon-button>`);
        expect(containerOf(el).classList.contains(width)).to.be.true;
      });
    });
  });

  suite('link mode (href)', () => {
    test('renders an <a> instead of a <button> when href is set', async () => {
      const el = await fixture<IconButton>(html`<u-icon-button href="/x">i</u-icon-button>`);
      expect(el.shadowRoot!.querySelector('a')).to.exist;
      expect(el.shadowRoot!.querySelector('button')).to.be.null;
    });
  });

  suite('disabled property', () => {
    test('reflects to the disabled attribute and the inner button', async () => {
      const el = await fixture<IconButton>(html`<u-icon-button>i</u-icon-button>`);
      el.disabled = true;
      await el.updateComplete;
      expect(el.hasAttribute('disabled')).to.be.true;
      expect(el.shadowRoot!.querySelector('button')!.disabled).to.be.true;
    });
  });

  suite('toggle behavior', () => {
    test('does not fire change on click when toggle=false', async () => {
      const el = await fixture<IconButton>(html`<u-icon-button>i</u-icon-button>`);
      let fired = false;
      el.addEventListener('change', () => (fired = true));
      el.shadowRoot!.querySelector('button')!.click();
      expect(fired).to.be.false;
    });

    test('toggles selected and fires change on click when toggle=true', async () => {
      const el = await fixture<IconButton>(html`<u-icon-button toggle>i</u-icon-button>`);
      const inner = el.shadowRoot!.querySelector('button')!;
      setTimeout(() => inner.click());
      const event = await oneEvent(el, 'change');
      expect(event).to.exist;
      expect(el.selected).to.be.true;
    });
  });
});

suite('u-icon-button aria forwarding', () => {
  teardown(() => {
    document.querySelectorAll('u-icon-button').forEach((el) => el.remove());
  });

  const innerButton = (el: IconButton) => el.shadowRoot!.querySelector('button')!;

  test('leaves aria-expanded out without the host attribute', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button aria-label="More"></u-icon-button>`);
    expect(innerButton(el).hasAttribute('aria-expanded')).to.be.false;
  });

  test('forwards aria-expanded and follows its changes', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button aria-label="More" aria-expanded="false"></u-icon-button>`);
    expect(innerButton(el).getAttribute('aria-expanded')).to.equal('false');

    el.setAttribute('aria-expanded', 'true');
    await el.updateComplete;
    expect(innerButton(el).getAttribute('aria-expanded')).to.equal('true');
  });

  test('follows aria-label changes after the first render', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button aria-label="More"></u-icon-button>`);
    el.setAttribute('aria-label', 'More options');
    await el.updateComplete;
    expect(innerButton(el).getAttribute('aria-label')).to.equal('More options');
  });
});

suite('u-icon-button title', () => {
  const inner = (el: IconButton) => el.shadowRoot!.querySelector<HTMLElement>('.button')!;

  teardown(() => {
    document.querySelectorAll('u-icon-button').forEach((el) => el.remove());
  });

  test('is forwarded as title, so the browser can use it as the fallback name', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button title="Back">i</u-icon-button>`);
    expect(inner(el).getAttribute('title')).to.equal('Back');
    expect(inner(el).hasAttribute('aria-label')).to.be.false;
  });

  test('keeps a different aria-label, which takes precedence over the title', async () => {
    const el = await fixture<IconButton>(
      html`<u-icon-button title="Back" aria-label="Back to the list">i</u-icon-button>`
    );
    expect(inner(el).getAttribute('title')).to.equal('Back');
    expect(inner(el).getAttribute('aria-label')).to.equal('Back to the list');
  });

  test('is forwarded to the inner link', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button href="/x" title="Edit">i</u-icon-button>`);
    expect(inner(el).localName).to.equal('a');
    expect(inner(el).getAttribute('title')).to.equal('Edit');
  });

  test('follows changes and removal after the first render', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button title="Play">i</u-icon-button>`);
    el.title = 'Pause';
    await el.updateComplete;
    expect(inner(el).getAttribute('title')).to.equal('Pause');

    el.removeAttribute('title');
    await el.updateComplete;
    expect(inner(el).hasAttribute('title')).to.be.false;
  });

  test('leaves the attribute out when the host has no title', async () => {
    const el = await fixture<IconButton>(html`<u-icon-button>i</u-icon-button>`);
    expect(inner(el).hasAttribute('title')).to.be.false;
  });
});

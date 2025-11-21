export default class UIComponent {
  constructor({ id, title, onClose }) {
    if (new.target === UIComponent) {
      throw new Error('UIComponent является абстрактным классом');
    }

    this.id = id;
    this.title = title || 'Без названия';
    this.onClose = onClose;

    this.rootElement = null;
    this.bodyElement = null;
    this._isMinimized = false;

    this._handleCloseClick = this._handleCloseClick.bind(this);
    this._handleMinimizeClick = this._handleMinimizeClick.bind(this);
  }

  createBaseElement() {
    const wrapper = document.createElement('section');
    wrapper.classList.add('widget');
    wrapper.dataset.widgetId = this.id;

    const header = document.createElement('header');
    header.classList.add('widget__header');

    const titleEl = document.createElement('h2');
    titleEl.classList.add('widget__title');
    titleEl.textContent = this.title;

    const controls = document.createElement('div');
    controls.classList.add('widget__controls');

    const minimizeBtn = document.createElement('button');
    minimizeBtn.type = 'button';
    minimizeBtn.classList.add('widget__btn', 'widget__btn--minimize');
    minimizeBtn.textContent = '—';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.classList.add('widget__btn', 'widget__btn--close');
    closeBtn.textContent = '×';

    controls.append(minimizeBtn, closeBtn);
    header.append(titleEl, controls);

    const body = document.createElement('div');
    body.classList.add('widget__body');

    wrapper.append(header, body);

    minimizeBtn.addEventListener('click', this._handleMinimizeClick);
    closeBtn.addEventListener('click', this._handleCloseClick);

    this.rootElement = wrapper;
    this.bodyElement = body;
    this._minimizeBtn = minimizeBtn;
    this._closeBtn = closeBtn;

    return wrapper;
  }

  _handleMinimizeClick() {
    this.toggleMinimize();
  }

  _handleCloseClick() {
    if (typeof this.onClose === 'function') {
      this.onClose(this.id);
    }
  }

  toggleMinimize() {
    this._isMinimized = !this._isMinimized;
    if (!this.rootElement) return;
    this.rootElement.classList.toggle('widget--minimized', this._isMinimized);
  }

  render() {
    throw new Error('Метод render() должен быть реализован в наследнике');
  }

  destroy() {
    if (this._minimizeBtn) {
      this._minimizeBtn.removeEventListener('click', this._handleMinimizeClick);
    }
    if (this._closeBtn) {
      this._closeBtn.removeEventListener('click', this._handleCloseClick);
    }

    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
    }

    this.rootElement = null;
    this.bodyElement = null;
  }
}

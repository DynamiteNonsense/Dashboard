import UIComponent from './UIComponent.js';

export default class QuoteWidget extends UIComponent {
  static LOCAL_QUOTES = [
    { text: 'Лучшее время посадить дерево было 20 лет назад. Следующее лучшее время — сегодня.', author: 'Китайская пословица' },
    { text: 'Не бойся делать шаг — бойся стоять на месте.', author: 'Неизвестный автор' },
    { text: 'Дисциплина — это мост между целями и достижениями.', author: 'Джим Рон' },
    { text: 'Путь в тысячу ли начинается с одного шага.', author: 'Лао-Цзы' },
  ];

  constructor(config) {
    super({ ...config, title: config.title || 'Случайная цитата' });

    this.currentQuote = null;
    this._handleRefreshClick = this._handleRefreshClick.bind(this);

    this._quoteTextEl = null;
    this._quoteAuthorEl = null;
    this._refreshBtn = null;
  }

  render() {
    const root = this.createBaseElement();

    const text = document.createElement('p');
    text.classList.add('quote__text');
    text.textContent = 'Загружаю цитату...';

    const author = document.createElement('p');
    author.classList.add('quote__author');

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.classList.add('btn', 'btn--secondary', 'quote__refresh');
    refreshBtn.textContent = 'Обновить';

    this.bodyElement.append(text, author, refreshBtn);

    this._quoteTextEl = text;
    this._quoteAuthorEl = author;
    this._refreshBtn = refreshBtn;

    refreshBtn.addEventListener('click', this._handleRefreshClick);

    this._fetchQuote();

    return root;
  }

  async _fetchQuote() {
    if (!this._quoteTextEl) return;

    this._quoteTextEl.textContent = 'Загружаю цитату...';
    this._quoteAuthorEl.textContent = '';

    try {
      const response = await fetch('https://api.quotable.io/random');
      if (!response.ok) {
        throw new Error('Ошибка сети');
      }
      const data = await response.json();

      this.currentQuote = {
        text: data.content,
        author: data.author,
      };

      this._quoteTextEl.textContent = `"${this.currentQuote.text}"`;
      this._quoteAuthorEl.textContent = this.currentQuote.author
        ? `— ${this.currentQuote.author}`
        : '';
    } catch (error) {
      console.error('Ошибка при загрузке цитаты:', error);
      this._setLocalQuote();
    }
  }

  _setLocalQuote() {
    const quotes = QuoteWidget.LOCAL_QUOTES;
    const random = quotes[Math.floor(Math.random() * quotes.length)];

    this.currentQuote = random;

    this._quoteTextEl.textContent = `"${random.text}"`;
    this._quoteAuthorEl.textContent = random.author ? `— ${random.author}` : '';
  }

  _handleRefreshClick() {
    this._fetchQuote();
  }

  destroy() {
    if (this._refreshBtn) {
      this._refreshBtn.removeEventListener('click', this._handleRefreshClick);
    }
    super.destroy();
  }
}

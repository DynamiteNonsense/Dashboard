import UIComponent from './UIComponent.js';

export default class WeatherWidget extends UIComponent {
  constructor(config) {
    super({ ...config, title: config.title || 'Погода' });

    this.city = 'Берлин';
    this.latitude = 52.52;
    this.longitude = 13.41;

    this._formEl = null;
    this._inputEl = null;
    this._locationEl = null;
    this._tempEl = null;
    this._detailsEl = null;
    this._refreshBtn = null;

    this._handleRefreshClick = this._handleRefreshClick.bind(this);
    this._handleFormSubmit = this._handleFormSubmit.bind(this);
  }

  render() {
    const root = this.createBaseElement();

    const form = document.createElement('form');
    form.classList.add('weather__form');

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Введите город...';
    input.classList.add('weather__input');
    input.value = this.city;

    const searchBtn = document.createElement('button');
    searchBtn.type = 'submit';
    searchBtn.classList.add('btn', 'btn--ghost', 'weather__search-btn');
    searchBtn.textContent = 'Найти';

    form.append(input, searchBtn);

    const location = document.createElement('p');
    location.classList.add('weather__location');
    location.textContent = this.city;

    const temp = document.createElement('p');
    temp.classList.add('weather__temp');
    temp.textContent = '—';

    const details = document.createElement('p');
    details.classList.add('weather__details');
    details.textContent = 'Загружаю погоду...';

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.classList.add('btn', 'btn--ghost', 'weather__refresh');
    refreshBtn.textContent = 'Обновить';

    this.bodyElement.append(form, location, temp, details, refreshBtn);

    this._formEl = form;
    this._inputEl = input;
    this._locationEl = location;
    this._tempEl = temp;
    this._detailsEl = details;
    this._refreshBtn = refreshBtn;

    form.addEventListener('submit', this._handleFormSubmit);
    refreshBtn.addEventListener('click', this._handleRefreshClick);

    this._fetchWeather();

    return root;
  }

  _handleRefreshClick() {
    this._fetchWeather();
  }

  async _handleFormSubmit(event) {
    event.preventDefault();
    const city = this._inputEl.value.trim();
    if (!city) return;

    await this._searchCityAndWeather(city);
  }

  async _searchCityAndWeather(cityName) {
    try {
      this._detailsEl.textContent = 'Ищу город...';

      const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1&language=ru&format=json`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Ошибка сети при геокодинге');
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        this._detailsEl.textContent = 'Город не найден. Попробуйте другой запрос.';
        return;
      }

      const place = data.results[0];

      this.city = place.name;
      this.latitude = place.latitude;
      this.longitude = place.longitude;

      const country = place.country ? `, ${place.country}` : '';
      this._locationEl.textContent = `${this.city}${country}`;

      await this._fetchWeather();
    } catch (error) {
      console.error(error);
      this._detailsEl.textContent =
        'Не удалось найти город. Проверьте соединение и попробуйте ещё раз.';
    }
  }

  async _fetchWeather() {
    if (!this._tempEl || !this._detailsEl) return;

    this._detailsEl.textContent = 'Загружаю погоду...';

    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${this.latitude}` +
        `&longitude=${this.longitude}&current_weather=true`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Ошибка сети при загрузке погоды');
      }

      const data = await response.json();
      if (!data.current_weather) {
        throw new Error('Нет данных о погоде');
      }

      const current = data.current_weather;

      const temp = Math.round(current.temperature);
      const wind = Math.round(current.windspeed);
      const code = current.weathercode;

      this._tempEl.textContent = `${temp}°C`;
      this._detailsEl.textContent = `Ветер: ${wind} км/ч, код погоды: ${code}`;
    } catch (error) {
      console.error(error);
      this._detailsEl.textContent =
        'Не удалось загрузить погоду. Попробуйте ещё раз.';
    }
  }

  destroy() {
    if (this._formEl) {
      this._formEl.removeEventListener('submit', this._handleFormSubmit);
    }
    if (this._refreshBtn) {
      this._refreshBtn.removeEventListener('click', this._handleRefreshClick);
    }
    super.destroy();
  }
}

import { UIComponent } from './UIComponent.js';

export class CryptoWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: 'Криптовалюта',
            icon: '₿',
            ...config
        });
        this.cryptoData = null;
        this.coin = config.coin || 'bitcoin';
    }

    renderContent() {
        if (!this.cryptoData) {
            return '<div class="loading">Загрузка данных...</div>';
        }

        const crypto = this.cryptoData;
        const change24h = crypto.price_change_percentage_24h;
        const isPositive = change24h >= 0;

        return `
            <div class="crypto-content">
                <div class="crypto-price">$${crypto.current_price.toLocaleString()}</div>
                <div class="crypto-change ${isPositive ? 'change-positive' : 'change-negative'}">
                    ${isPositive ? '↗' : '↘'} ${Math.abs(change24h).toFixed(2)}%
                </div>
                <div class="crypto-stats">
                    <div class="crypto-stat">
                        <div class="stat-label">Капитализация</div>
                        <div class="stat-value">$${(crypto.market_cap / 1e9).toFixed(1)} млрд</div>
                    </div>
                    <div class="crypto-stat">
                        <div class="stat-label">Объем (24ч)</div>
                        <div class="stat-value">$${(crypto.total_volume / 1e9).toFixed(1)} млрд</div>
                    </div>
                    <div class="crypto-stat">
                        <div class="stat-label">Макс. цена</div>
                        <div class="stat-value">$${crypto.ath.toLocaleString()}</div>
                    </div>
                    <div class="crypto-stat">
                        <div class="stat-label">Ранг</div>
                        <div class="stat-value">#${crypto.market_cap_rank}</div>
                    </div>
                </div>
            </div>
        `;
    }

    async fetchCryptoData() {
        try {
            const response = await fetch(
                `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${this.coin}&order=market_cap_desc&per_page=1&page=1&sparkline=false`
            );
            
            if (!response.ok) {
                throw new Error('Crypto data not available');
            }
            
            const data = await response.json();
            this.cryptoData = data[0];
            this.update();
        } catch (error) {
            console.error('Ошибка при загрузке данных:', error);
            this.showError();
        }
    }

    showError() {
        const content = this.element.querySelector('.widget-content');
        content.innerHTML = `
            <div class="error">
                Не удалось загрузить данные о криптовалюте.
                <button class="refresh-quote" style="margin-top: 1rem;">Повторить</button>
            </div>
        `;
        this.bindCryptoEvents();
    }

    bindEvents() {
        super.bindEvents();
        this.bindCryptoEvents();
        this.fetchCryptoData();
    }

    bindCryptoEvents() {
        const refreshBtn = this.element.querySelector('.refresh-quote');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.fetchCryptoData());
        }
    }

    update() {
        if (this.element) {
            const content = this.element.querySelector('.widget-content');
            content.innerHTML = this.renderContent();
            this.bindCryptoEvents();
        }
    }
}
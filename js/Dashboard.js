import ToDoWidget from './ToDoWidget.js';
import QuoteWidget from './QuoteWidget.js';
import WeatherWidget from './WeatherWidget.js';

export default class Dashboard {
  constructor(rootElement) {
    this.rootElement = rootElement;
    this.widgets = [];
    this._idCounter = 1;
  }

  addWidget(widgetType) {
    const id = `${widgetType}-${this._idCounter++}`;

    const commonConfig = {
      id,
      onClose: (widgetId) => this.removeWidget(widgetId),
    };

    let widget = null;

    switch (widgetType) {
      case 'todo':
        widget = new ToDoWidget(commonConfig);
        break;
      case 'quote':
        widget = new QuoteWidget(commonConfig);
        break;
      case 'weather':
        widget = new WeatherWidget(commonConfig);
        break;
      default:
        console.warn(`Неизвестный тип виджета: ${widgetType}`);
        return;
    }

    const element = widget.render();
    this.rootElement.append(element);
    this.widgets.push(widget);
  }

  removeWidget(widgetId) {
    const index = this.widgets.findIndex(widget => widget.id === widgetId);
    if (index === -1) return;

    const [widget] = this.widgets.splice(index, 1);
    widget.destroy();
  }
}

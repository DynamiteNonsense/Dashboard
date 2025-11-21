import Dashboard from './js/Dashboard.js';

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('dashboard-root');
  const dashboard = new Dashboard(root);

  const addTodoBtn = document.getElementById('add-todo-btn');
  const addQuoteBtn = document.getElementById('add-quote-btn');
  const addWeatherBtn = document.getElementById('add-weather-btn');

  addTodoBtn.addEventListener('click', () => {
    dashboard.addWidget('todo');
  });

  addQuoteBtn.addEventListener('click', () => {
    dashboard.addWidget('quote');
  });

  addWeatherBtn.addEventListener('click', () => {
    dashboard.addWidget('weather');
  });

  dashboard.addWidget('todo');
  dashboard.addWidget('quote');
  dashboard.addWidget('weather');
});

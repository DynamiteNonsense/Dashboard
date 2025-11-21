import UIComponent from './UIComponent.js';

export default class ToDoWidget extends UIComponent {
  constructor(config) {
    super({ ...config, title: config.title || 'Список дел' });

    this.tasks = [];

    this._handleFormSubmit = this._handleFormSubmit.bind(this);
    this._handleListClick = this._handleListClick.bind(this);

    this._formElement = null;
    this._inputElement = null;
    this._listElement = null;
  }

  render() {
    const root = this.createBaseElement();

    const form = document.createElement('form');
    form.classList.add('todo__form');

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Новая задача...';
    input.classList.add('todo__input');

    const addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.textContent = 'Добавить';
    addBtn.classList.add('btn', 'btn--primary', 'todo__add-btn');

    form.append(input, addBtn);

    const list = document.createElement('ul');
    list.classList.add('todo__list');

    this.bodyElement.append(form, list);

    this._formElement = form;
    this._inputElement = input;
    this._listElement = list;

    form.addEventListener('submit', this._handleFormSubmit);
    list.addEventListener('click', this._handleListClick);

    return root;
  }

  _handleFormSubmit(event) {
    event.preventDefault();
    const value = this._inputElement.value.trim();
    if (!value) return;

    this._addTask(value);
    this._inputElement.value = '';
    this._inputElement.focus();
  }

  _handleListClick(event) {
    const deleteBtn = event.target.closest('.todo__delete');
    const checkbox = event.target.closest('.todo__checkbox');

    if (deleteBtn) {
      const li = deleteBtn.closest('.todo__item');
      if (!li) return;
      const id = li.dataset.taskId;
      this._deleteTask(id);
      return;
    }

    if (checkbox) {
      const li = checkbox.closest('.todo__item');
      if (!li) return;
      const id = li.dataset.taskId;
      this._toggleTask(id, checkbox.checked);
    }
  }

  _addTask(text) {
    const task = {
      id: String(Date.now()) + Math.random().toString(16).slice(2),
      text,
      done: false,
    };

    this.tasks.push(task);
    this._renderTasks();
  }

  _deleteTask(taskId) {
    this.tasks = this.tasks.filter(task => task.id !== taskId);
    this._renderTasks();
  }

  _toggleTask(taskId, done) {
    const task = this.tasks.find(t => t.id === taskId);
    if (task) {
      task.done = done;
      this._renderTasks();
    }
  }

  _renderTasks() {
    if (!this._listElement) return;

    this._listElement.innerHTML = '';

    this.tasks.forEach(task => {
      const li = document.createElement('li');
      li.classList.add('todo__item');
      if (task.done) {
        li.classList.add('todo__item--done');
      }
      li.dataset.taskId = task.id;

      const label = document.createElement('label');
      label.classList.add('todo__label');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.classList.add('todo__checkbox');
      checkbox.checked = task.done;

      const textSpan = document.createElement('span');
      textSpan.classList.add('todo__text');
      textSpan.textContent = task.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.classList.add('todo__delete');
      deleteBtn.textContent = '×';

      label.append(checkbox, textSpan);
      li.append(label, deleteBtn);
      this._listElement.append(li);
    });
  }

  destroy() {
    if (this._formElement) {
      this._formElement.removeEventListener('submit', this._handleFormSubmit);
    }
    if (this._listElement) {
      this._listElement.removeEventListener('click', this._handleListClick);
    }
    super.destroy();
  }
}

import {
  addCheckItem,
  renameCheckItem,
  updateCheckItemState,
  deleteCheckItem,
} from './checklist-api.js';
import { createElement } from '../utils/dom.js';
import { isValidText } from '../utils/validation.js';

// Reusable Trello-style inline rename: Enter or click outside saves, Escape cancels
export function createRenameForm(initialText, onSave, onCancel) {
  const form = createElement('form', 'inline-form');

  const input = createElement('input', 'form-input');
  input.type = 'text';
  input.name = 'renameItem';
  input.value = initialText;
  input.required = true;

  let isFinished = false;

  async function saveChanges() {
    if (isFinished) {
      return;
    }
    isFinished = true;

    const updatedText = input.value.trim();

    if (!isValidText(updatedText) || updatedText === initialText) {
      onCancel();
      return;
    }

    input.disabled = true;
    try {
      await onSave(updatedText);
    } finally {
      input.disabled = false;
    }
  }

  // Press Escape to cancel without closing the modal
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      isFinished = true;
      onCancel();
    }
  });

  // Press Enter to save
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveChanges();
  });

  // Click outside to save
  input.addEventListener('blur', () => {
    saveChanges();
  });

  form.append(input);
  return form;
}

// Build a single checkitem row: checkbox toggles, text renames, × deletes
export function createCheckItemRow(cardId, checklistId, item, onRefreshModal) {
  const row = createElement('div', 'checkitem-row');
  const isCompleted = item.state === 'complete';

  const labelBox = createElement(
    'div',
    isCompleted ? 'checkitem-label completed' : 'checkitem-label',
  );

  const checkbox = createElement('input');
  checkbox.type = 'checkbox';
  checkbox.name = `checkitem-${item.id}`;
  checkbox.checked = isCompleted;

  const textSpan = createElement('span', '', item.name);
  textSpan.title = 'Click to rename';
  labelBox.append(checkbox, textSpan);

  const actions = createElement('div', 'checkitem-actions');

  const deleteBtn = createElement(
    'button',
    'button delete-button small-button',
    '×',
  );
  deleteBtn.type = 'button';
  deleteBtn.title = 'Delete item';

  // Toggle complete / incomplete with rollback on failure
  checkbox.addEventListener('change', async () => {
    const previousState = !checkbox.checked;
    const nextState = checkbox.checked ? 'complete' : 'incomplete';

    checkbox.disabled = true;
    labelBox.classList.toggle('completed', checkbox.checked);

    try {
      await updateCheckItemState(cardId, item.id, nextState);
    } catch (error) {
      checkbox.checked = previousState;
      labelBox.classList.toggle('completed', previousState);
      window.alert('Could not update checkitem status.');
    } finally {
      checkbox.disabled = false;
    }
  });

  // Click directly on checkitem text to rename (Trello-style)
  textSpan.addEventListener('click', () => {
    const renameForm = createRenameForm(
      item.name,
      async (newName) => {
        try {
          await renameCheckItem(cardId, item.id, newName);
          await onRefreshModal();
        } catch (error) {
          window.alert('Could not rename checkitem.');
        }
      },
      () => {
        row.replaceChildren(labelBox, actions);
      },
    );

    row.replaceChildren(renameForm);
    const input = renameForm.querySelector('input');
    input.focus();
    input.select();
  });

  // Delete checkitem
  deleteBtn.addEventListener('click', async () => {
    const confirmed = window.confirm(`Delete "${item.name}"?`);
    if (!confirmed) {
      return;
    }

    deleteBtn.disabled = true;

    try {
      await deleteCheckItem(checklistId, item.id);
      await onRefreshModal();
    } catch (error) {
      window.alert('Could not delete checkitem.');
    } finally {
      deleteBtn.disabled = false;
    }
  });

  actions.append(deleteBtn);
  row.append(labelBox, actions);
  return row;
}

// Build the "+ Add an item" form inside a checklist
export function createAddCheckItemForm(checklistId, onRefreshModal) {
  const wrapper = createElement('div', 'add-checkitem-box');

  const openBtn = createElement(
    'button',
    'button secondary-button small-button',
    '+ Add an item',
  );
  openBtn.type = 'button';

  const form = createElement('form', 'inline-form hidden');

  const input = createElement('input', 'form-input');
  input.type = 'text';
  input.name = 'checkItemTitle';
  input.placeholder = 'Add an item...';
  input.required = true;

  const actions = createElement('div', 'form-actions');

  const addBtn = createElement(
    'button',
    'button primary-button small-button',
    'Add',
  );
  addBtn.type = 'submit';

  const cancelBtn = createElement(
    'button',
    'button secondary-button small-button',
    'Cancel',
  );
  cancelBtn.type = 'button';

  openBtn.addEventListener('click', () => {
    openBtn.classList.add('hidden');
    form.classList.remove('hidden');
    input.focus();
  });

  cancelBtn.addEventListener('click', () => {
    input.value = '';
    form.classList.add('hidden');
    openBtn.classList.remove('hidden');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const itemName = input.value.trim();

    if (!isValidText(itemName)) {
      window.alert('Please enter an item name.');
      return;
    }

    addBtn.disabled = true;
    addBtn.textContent = 'Adding...';

    try {
      await addCheckItem(checklistId, itemName);
      input.value = '';
      await onRefreshModal();
    } catch (error) {
      window.alert('Could not add checkitem.');
    } finally {
      addBtn.disabled = false;
      addBtn.textContent = 'Add';
    }
  });

  actions.append(addBtn, cancelBtn);
  form.append(input, actions);
  wrapper.append(openBtn, form);
  return wrapper;
}

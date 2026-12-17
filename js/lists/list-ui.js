import { clearElement, createElement } from '../utils/dom.js';
import { isValidText } from '../utils/validation.js';
import { createCardElement } from '../cards/card-ui.js';

// Build the inline input to rename a list (Enter/blur saves, Escape cancels)
function createRenameListForm(list, onRenameList, onCancel) {
  const form = createElement('form', 'inline-form');
  const listNameInput = createElement('input', 'text-input');
  listNameInput.type = 'text';
  listNameInput.name = 'renameList';
  listNameInput.value = list.name;

  let isFinished = false;

  async function saveChanges() {
    if (isFinished) {
      return;
    }
    isFinished = true;

    const newListName = listNameInput.value.trim();

    if (!isValidText(newListName) || newListName === list.name) {
      onCancel();
      return;
    }

    listNameInput.disabled = true;
    try {
      await onRenameList(list.id, newListName);
    } finally {
      listNameInput.disabled = false;
    }
  }

  listNameInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      isFinished = true;
      onCancel();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveChanges();
  });

  listNameInput.addEventListener('blur', () => {
    saveChanges();
  });

  form.appendChild(listNameInput);
  return form;
}

// Build the Add Card button and form at the bottom of a list
function createAddCardSection(listId, onCreateCard) {
  const section = createElement('div');
  const openFormButton = createElement(
    'button',
    'button secondary-button small-button',
    '+ Add a card',
  );
  openFormButton.type = 'button';

  const form = createElement('form', 'inline-form hidden');
  const cardTitleInput = createElement('input', 'text-input');
  cardTitleInput.type = 'text';
  cardTitleInput.name = 'cardTitle';
  cardTitleInput.placeholder = 'Enter card title...';

  const formActions = createElement('div', 'form-actions');
  const addButton = createElement(
    'button',
    'button primary-button small-button',
    'Add Card',
  );
  addButton.type = 'submit';

  const cancelButton = createElement(
    'button',
    'button secondary-button small-button',
    '×',
  );
  cancelButton.type = 'button';
  cancelButton.title = 'Cancel';

  formActions.appendChild(addButton);
  formActions.appendChild(cancelButton);
  form.appendChild(cardTitleInput);
  form.appendChild(formActions);

  openFormButton.addEventListener('click', () => {
    openFormButton.classList.add('hidden');
    form.classList.remove('hidden');
    cardTitleInput.focus();
  });

  cancelButton.addEventListener('click', () => {
    cardTitleInput.value = '';
    form.classList.add('hidden');
    openFormButton.classList.remove('hidden');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const cardTitle = cardTitleInput.value.trim();

    if (!isValidText(cardTitle)) {
      return;
    }

    addButton.disabled = true;
    addButton.textContent = 'Adding...';

    try {
      await onCreateCard(listId, cardTitle);
    } finally {
      addButton.disabled = false;
      addButton.textContent = 'Add Card';
    }
  });

  section.appendChild(openFormButton);
  section.appendChild(form);
  return section;
}

// Build one list column: click title to rename, × button to archive
export function createListElement(list, cards, handlers) {
  const listColumn = createElement('article', 'list-column');

  const listHeader = createElement('header', 'list-header');
  const listTitle = createElement('h2', 'list-title', list.name);
  listTitle.style.cursor = 'pointer';
  listTitle.title = 'Click to rename list';

  const listActions = createElement('div', 'list-actions');

  const archiveButton = createElement(
    'button',
    'button delete-button small-button',
    '×',
  );
  archiveButton.type = 'button';
  archiveButton.title = 'Archive list';

  // Click directly on list title to rename (Trello-style)
  listTitle.addEventListener('click', () => {
    function showNormalHeader() {
      clearElement(listHeader);
      listHeader.appendChild(listTitle);
      listHeader.appendChild(listActions);
    }

    const renameForm = createRenameListForm(
      list,
      handlers.onRenameList,
      showNormalHeader,
    );
    clearElement(listHeader);
    listHeader.appendChild(renameForm);

    const inputField = renameForm.querySelector('input');
    inputField.focus();
    inputField.select();
  });

  // Confirm and archive the list
  archiveButton.addEventListener('click', async () => {
    const isConfirmed = window.confirm(`Archive list "${list.name}"?`);
    if (!isConfirmed) {
      return;
    }

    archiveButton.disabled = true;
    try {
      await handlers.onArchiveList(list.id);
    } finally {
      archiveButton.disabled = false;
    }
  });

  listActions.appendChild(archiveButton);
  listHeader.appendChild(listTitle);
  listHeader.appendChild(listActions);

  // Cards container inside this list
  const cardsContainer = createElement('div', 'list-cards');

  if (cards.length === 0) {
    const emptyMessage = createElement('p', 'empty-message', 'No cards yet');
    cardsContainer.appendChild(emptyMessage);
  } else {
    for (const card of cards) {
      const cardElement = createCardElement(card, handlers);
      cardsContainer.appendChild(cardElement);
    }
  }

  const addCardSection = createAddCardSection(list.id, handlers.onCreateCard);

  listColumn.appendChild(listHeader);
  listColumn.appendChild(cardsContainer);
  listColumn.appendChild(addCardSection);

  return listColumn;
}

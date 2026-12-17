import { clearElement, createElement } from '../utils/dom.js';
import { isValidText } from '../utils/validation.js';
import { createListElement } from '../lists/list-ui.js';

// Show a loading or error message inside the board area
export function showBoardMessage(message) {
  const boardListsContainer = document.getElementById('boardLists');
  clearElement(boardListsContainer);

  const messageElement = createElement('p', 'board-message', message);
  boardListsContainer.appendChild(messageElement);
}

// Build the Add List button and form at the end of the board
function createAddListBox(onCreateList) {
  const addListBox = createElement('div', 'add-list-box');
  const openFormButton = createElement(
    'button',
    'button secondary-button',
    '+ Add another list',
  );
  openFormButton.type = 'button';

  const form = createElement('form', 'inline-form hidden');
  const listNameInput = createElement('input', 'text-input');
  listNameInput.type = 'text';
  listNameInput.name = 'listName';
  listNameInput.placeholder = 'Enter list name...';

  const formActions = createElement('div', 'form-actions');
  const addButton = createElement(
    'button',
    'button primary-button small-button',
    'Add list',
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
  form.appendChild(listNameInput);
  form.appendChild(formActions);

  // Show the form and switch box to dark list styling
  openFormButton.addEventListener('click', () => {
    addListBox.classList.add('active');
    openFormButton.classList.add('hidden');
    form.classList.remove('hidden');
    listNameInput.focus();
  });

  // Hide the form and restore translucent box
  cancelButton.addEventListener('click', () => {
    listNameInput.value = '';
    addListBox.classList.remove('active');
    form.classList.add('hidden');
    openFormButton.classList.remove('hidden');
  });

  // Create a new list when the form is submitted
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const listName = listNameInput.value.trim();

    if (!isValidText(listName)) {
      return;
    }

    addButton.disabled = true;
    addButton.textContent = 'Adding...';

    try {
      await onCreateList(listName);
    } finally {
      addButton.disabled = false;
      addButton.textContent = 'Add list';
    }
  });

  addListBox.appendChild(openFormButton);
  addListBox.appendChild(form);
  return addListBox;
}

// Display the board title, all lists, and the Add List box
export function renderBoard(boardData, handlers) {
  const boardTitleElement = document.getElementById('boardTitle');
  const boardListsContainer = document.getElementById('boardLists');

  boardTitleElement.textContent = boardData.board.name;
  applyBoardBackground(boardData.board);
  clearElement(boardListsContainer);

  for (const list of boardData.lists) {
    const cardsInList = boardData.cards.filter(
      (card) => card.idList === list.id,
    );
    const listColumn = createListElement(list, cardsInList, handlers);
    boardListsContainer.appendChild(listColumn);
  }

  const addListBox = createAddListBox(handlers.onCreateList);
  boardListsContainer.appendChild(addListBox);
}

// Sync the page background with the Trello board's current background
function applyBoardBackground(board) {
  const prefs = board.prefs || {};

  if (prefs.backgroundImage) {
    document.body.style.backgroundImage = `url("${prefs.backgroundImage}")`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundColor = prefs.backgroundColor || '#1d2125';
  } else if (prefs.backgroundColor) {
    document.body.style.backgroundImage = 'none';
    document.body.style.backgroundColor = prefs.backgroundColor;
  } else {
    document.body.style.backgroundImage = 'none';
    document.body.style.backgroundColor = '#1d2125';
  }
}

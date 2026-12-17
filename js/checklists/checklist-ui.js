import {
  getCardChecklists,
  createChecklist,
  renameChecklist,
  deleteChecklist,
} from './checklist-api.js';
import {
  createRenameForm,
  createCheckItemRow,
  createAddCheckItemForm,
} from './checkitem-ui.js';
import { createElement, clearElement } from '../utils/dom.js';
import { isValidText } from '../utils/validation.js';

let activeCard = null;
let onRenameCardHandler = null;
let onArchiveCardHandler = null;
let modalElements = null;

// Cache modal DOM references once so title is never lost when swapped for a form
function getModalElements() {
  if (!modalElements) {
    const header = document.querySelector('.modal-header');
    const closeBtn = document.getElementById('closeModalBtn');

    const headerActions = createElement('div', 'checklist-actions');
    const archiveBtn = createElement(
      'button',
      'button delete-button small-button',
      'Archive',
    );
    archiveBtn.type = 'button';
    archiveBtn.title = 'Archive card';

    headerActions.append(archiveBtn, closeBtn);

    modalElements = {
      overlay: document.getElementById('cardModal'),
      header: header,
      title: document.getElementById('modalCardTitle'),
      headerActions: headerActions,
      archiveBtn: archiveBtn,
      closeBtn: closeBtn,
      body: document.getElementById('modalBody'),
    };
  }
  return modalElements;
}

// Wire up modal close button, archive button, backdrop click, Escape key, and card rename
export function initModalEvents() {
  const { overlay, header, title, headerActions, archiveBtn, closeBtn } =
    getModalElements();

  closeBtn.addEventListener('click', closeCardModal);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      closeCardModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.classList.contains('hidden')) {
      closeCardModal();
    }
  });

  // Archive card from inside the modal
  archiveBtn.addEventListener('click', async () => {
    if (!activeCard || !onArchiveCardHandler) {
      return;
    }

    const confirmed = window.confirm(`Archive card "${activeCard.name}"?`);
    if (!confirmed) {
      return;
    }

    archiveBtn.disabled = true;
    archiveBtn.textContent = 'Archiving...';

    try {
      await onArchiveCardHandler(activeCard.id);
      closeCardModal();
    } finally {
      archiveBtn.disabled = false;
      archiveBtn.textContent = 'Archive';
    }
  });

  // Click card title inside modal to rename it (Trello-style)
  title.style.cursor = 'pointer';
  title.title = 'Click to rename card';

  title.addEventListener('click', () => {
    if (!activeCard || !onRenameCardHandler) {
      return;
    }

    const renameForm = createRenameForm(
      activeCard.name,
      async (newName) => {
        await onRenameCardHandler(activeCard.id, newName);
        activeCard.name = newName;
        title.textContent = newName;
        header.replaceChildren(title, headerActions);
      },
      () => {
        header.replaceChildren(title, headerActions);
      },
    );

    header.replaceChildren(renameForm, headerActions);
    const input = renameForm.querySelector('input');
    input.focus();
    input.select();
  });
}

// Open the modal for a specific card and load its checklists
export async function openCardModal(card, onRenameCard, onArchiveCard) {
  const { overlay, header, title, headerActions } = getModalElements();
  activeCard = card;
  onRenameCardHandler = onRenameCard;
  onArchiveCardHandler = onArchiveCard;

  title.textContent = card.name;
  header.replaceChildren(title, headerActions);
  overlay.classList.remove('hidden');

  await loadModalChecklists();
}

export function closeCardModal() {
  const { overlay, header, title, headerActions, body } = getModalElements();
  overlay.classList.add('hidden');
  header.replaceChildren(title, headerActions);
  clearElement(body);
  activeCard = null;
  onRenameCardHandler = null;
  onArchiveCardHandler = null;
}

// Fetch and render all checklists for the active card
async function loadModalChecklists() {
  if (!activeCard) {
    return;
  }

  const { body } = getModalElements();
  clearElement(body);
  body.append(createElement('p', 'status-message', 'Loading checklists...'));

  try {
    const checklists = await getCardChecklists(activeCard.id);
    clearElement(body);

    const addSection = createAddChecklistSection(
      activeCard.id,
      loadModalChecklists,
    );
    body.append(addSection);

    if (checklists.length === 0) {
      body.append(createElement('p', 'empty-message', 'No checklists yet.'));
      return;
    }

    checklists.forEach((checklist) => {
      const checklistEl = createChecklistElement(
        activeCard.id,
        checklist,
        loadModalChecklists,
      );
      body.append(checklistEl);
    });
  } catch (error) {
    clearElement(body);
    body.append(
      createElement('p', 'status-message', 'Could not load checklists.'),
    );
  }
}

// Build the "+ Add Checklist" form at the top of the modal
function createAddChecklistSection(cardId, onRefreshModal) {
  const section = createElement('div', 'modal-section');
  const form = createElement('form', 'inline-form');

  const input = createElement('input', 'form-input');
  input.type = 'text';
  input.name = 'checklistTitle';
  input.placeholder = 'New checklist title...';
  input.required = true;

  const addBtn = createElement(
    'button',
    'button primary-button small-button',
    'Add Checklist',
  );
  addBtn.type = 'submit';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = input.value.trim();

    if (!isValidText(title)) {
      window.alert('Please enter a checklist title.');
      return;
    }

    addBtn.disabled = true;
    addBtn.textContent = 'Adding...';

    try {
      await createChecklist(cardId, title);
      input.value = '';
      await onRefreshModal();
    } catch (error) {
      window.alert('Could not create checklist.');
    } finally {
      addBtn.disabled = false;
      addBtn.textContent = 'Add Checklist';
    }
  });

  form.append(input, addBtn);
  section.append(form);
  return section;
}

// Build one checklist block: click title to rename, button to delete
function createChecklistElement(cardId, checklist, onRefreshModal) {
  const box = createElement('div', 'checklist-box');
  const header = createElement('div', 'checklist-header');

  const title = createElement('h3', 'checklist-title', checklist.name);
  title.style.cursor = 'pointer';
  title.title = 'Click to rename';

  const actions = createElement('div', 'checklist-actions');

  const deleteBtn = createElement(
    'button',
    'button delete-button small-button',
    'Delete',
  );
  deleteBtn.type = 'button';

  // Click directly on checklist title to rename (Trello-style)
  title.addEventListener('click', () => {
    const renameForm = createRenameForm(
      checklist.name,
      async (newName) => {
        try {
          await renameChecklist(checklist.id, newName);
          await onRefreshModal();
        } catch (error) {
          window.alert('Could not rename checklist.');
        }
      },
      () => {
        header.replaceChildren(title, actions);
      },
    );

    header.replaceChildren(renameForm);
    const input = renameForm.querySelector('input');
    input.focus();
    input.select();
  });

  deleteBtn.addEventListener('click', async () => {
    const confirmed = window.confirm(`Delete checklist "${checklist.name}"?`);
    if (!confirmed) {
      return;
    }

    deleteBtn.disabled = true;
    deleteBtn.textContent = 'Deleting...';

    try {
      await deleteChecklist(checklist.id);
      await onRefreshModal();
    } catch (error) {
      window.alert('Could not delete checklist.');
    } finally {
      deleteBtn.disabled = false;
      deleteBtn.textContent = 'Delete';
    }
  });

  actions.append(deleteBtn);
  header.append(title, actions);

  const itemsList = createElement('div', 'checkitem-list');
  const checkItems = checklist.checkItems || [];

  if (checkItems.length === 0) {
    itemsList.append(createElement('p', 'empty-message', 'No items yet.'));
  } else {
    checkItems.forEach((item) => {
      const itemRow = createCheckItemRow(
        cardId,
        checklist.id,
        item,
        onRefreshModal,
      );
      itemsList.append(itemRow);
    });
  }

  const addItemForm = createAddCheckItemForm(checklist.id, onRefreshModal);

  box.append(header, itemsList, addItemForm);
  return box;
}

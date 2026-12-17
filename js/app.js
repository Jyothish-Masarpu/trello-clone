import { getBoardData } from './board/board-api.js';
import { renderBoard, showBoardMessage } from './board/board-ui.js';
import { createList, renameList, archiveList } from './lists/list-api.js';
import { createCard, renameCard, archiveCard } from './cards/card-api.js';
import { initModalEvents, openCardModal } from './checklists/checklist-ui.js';

// Store the current board, lists, and cards
let currentBoardData = {
  board: null,
  lists: [],
  cards: [],
};

// Re-render the board with the updated data
function refreshBoardView() {
  renderBoard(currentBoardData, actionHandlers);
}

// Create a new list and add it to the board
async function handleCreateList(listName) {
  try {
    const newList = await createList(listName);
    currentBoardData.lists.push(newList);
    refreshBoardView();
  } catch (error) {
    window.alert('Could not create list.');
  }
}

// Rename a list and update its title on the board
async function handleRenameList(listId, newListName) {
  try {
    const updatedList = await renameList(listId, newListName);
    const targetList = currentBoardData.lists.find(
      (list) => list.id === listId,
    );
    if (targetList) {
      targetList.name = updatedList.name;
    }
    refreshBoardView();
  } catch (error) {
    window.alert('Could not rename list.');
  }
}

// Archive a list and remove its column and cards from the board
async function handleArchiveList(listId) {
  try {
    await archiveList(listId);
    currentBoardData.lists = currentBoardData.lists.filter(
      (list) => list.id !== listId,
    );
    currentBoardData.cards = currentBoardData.cards.filter(
      (card) => card.idList !== listId,
    );
    refreshBoardView();
  } catch (error) {
    window.alert('Could not archive list.');
  }
}

// Create a new card and add it to the board
async function handleCreateCard(listId, cardTitle) {
  try {
    const newCard = await createCard(listId, cardTitle);
    currentBoardData.cards.push(newCard);
    refreshBoardView();
  } catch (error) {
    window.alert('Could not create card.');
  }
}

// Rename a card (called from inside the card modal)
async function handleRenameCard(cardId, newCardName) {
  try {
    const updatedCard = await renameCard(cardId, newCardName);
    const targetCard = currentBoardData.cards.find(
      (card) => card.id === cardId,
    );
    if (targetCard) {
      targetCard.name = updatedCard.name;
    }
    refreshBoardView();
  } catch (error) {
    window.alert('Could not rename card.');
  }
}

// Archive a card and remove it from the board
async function handleArchiveCard(cardId) {
  try {
    await archiveCard(cardId);
    currentBoardData.cards = currentBoardData.cards.filter(
      (card) => card.id !== cardId,
    );
    refreshBoardView();
  } catch (error) {
    window.alert('Could not archive card.');
  }
}

// Group all action handlers passed to the board components
const actionHandlers = {
  onCreateList: handleCreateList,
  onRenameList: handleRenameList,
  onArchiveList: handleArchiveList,
  onCreateCard: handleCreateCard,
  onOpenCard: (card) =>
    openCardModal(card, handleRenameCard, handleArchiveCard),
};

// Load board data from Trello and display it
async function loadBoard() {
  const syncButton = document.getElementById('syncBtn');
  syncButton.disabled = true;
  syncButton.textContent = 'Syncing...';

  if (!currentBoardData.board) {
    showBoardMessage('Loading board from Trello...');
  }

  try {
    currentBoardData = await getBoardData();
    refreshBoardView();
  } catch (error) {
    console.error('Failed to load board:', error);
    showBoardMessage(
      'Could not load board. Check js/config/api-config.js and click Sync.',
    );
  } finally {
    syncButton.disabled = false;
    syncButton.textContent = 'Sync';
  }
}

// Set up button listeners and load the board on page start
function initApp() {
  const syncButton = document.getElementById('syncBtn');
  syncButton.addEventListener('click', loadBoard);

  initModalEvents();
  loadBoard();
}

initApp();

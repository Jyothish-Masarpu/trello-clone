import { trelloRequest } from '../api/trello-request.js';

// Fetch all checklists and their items for one card
export async function getCardChecklists(cardId) {
  const checklists = await trelloRequest(`/cards/${cardId}/checklists`);

  checklists.sort((a, b) => a.pos - b.pos);

  checklists.forEach((checklist) => {
    if (checklist.checkItems) {
      checklist.checkItems.sort((a, b) => a.pos - b.pos);
    }
  });

  return checklists;
}

// Create a new checklist on a card
export async function createChecklist(cardId, checklistName) {
  return trelloRequest(
    `/checklists?idCard=${cardId}&name=${encodeURIComponent(checklistName)}`,
    'POST',
  );
}

// Update the name of a checklist group
export async function renameChecklist(checklistId, newChecklistName) {
  return trelloRequest(
    `/checklists/${checklistId}?name=${encodeURIComponent(newChecklistName)}`,
    'PUT',
  );
}

// Delete a checklist
export async function deleteChecklist(checklistId) {
  return trelloRequest(`/checklists/${checklistId}`, 'DELETE');
}

// Add a new item inside a checklist
export async function addCheckItem(checklistId, checkItemName) {
  return trelloRequest(
    `/checklists/${checklistId}/checkItems?name=${encodeURIComponent(checkItemName)}`,
    'POST',
  );
}

// Mark a checklist item as complete or incomplete
export async function updateCheckItemState(cardId, checkItemId, itemState) {
  return trelloRequest(
    `/cards/${cardId}/checkItem/${checkItemId}?state=${itemState}`,
    'PUT',
  );
}

// Update the text of a checklist item
export async function renameCheckItem(cardId, checkItemId, newCheckItemName) {
  return trelloRequest(
    `/cards/${cardId}/checkItem/${checkItemId}?name=${encodeURIComponent(newCheckItemName)}`,
    'PUT',
  );
}

// Delete one item from a checklist
export async function deleteCheckItem(checklistId, checkItemId) {
  return trelloRequest(
    `/checklists/${checklistId}/checkItems/${checkItemId}`,
    'DELETE',
  );
}

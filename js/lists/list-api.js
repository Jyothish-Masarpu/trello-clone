import { API_CONFIG } from '../config/api-config.js';
import { trelloRequest } from '../api/trello-request.js';

// Create a new list at the end of the board
export async function createList(listName) {
  return trelloRequest(
    `/lists?name=${encodeURIComponent(listName)}&idBoard=${API_CONFIG.boardId}&pos=bottom`,
    'POST',
  );
}

// Update the name of an existing list
export async function renameList(listId, newListName) {
  return trelloRequest(
    `/lists/${listId}?name=${encodeURIComponent(newListName)}`,
    'PUT',
  );
}

// Remove a list from the board by closing it (Trello archives lists instead of hard deleting)
export async function archiveList(listId) {
  return trelloRequest(`/lists/${listId}/closed?value=true`, 'PUT');
}

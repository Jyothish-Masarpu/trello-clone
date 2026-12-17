import { trelloRequest } from '../api/trello-request.js';

// Create a new card inside a list
export async function createCard(listId, cardName) {
  return trelloRequest(
    `/cards?name=${encodeURIComponent(cardName)}&idList=${listId}`,
    'POST',
  );
}

// Update the name of an existing card
export async function renameCard(cardId, newCardName) {
  return trelloRequest(
    `/cards/${cardId}?name=${encodeURIComponent(newCardName)}`,
    'PUT',
  );
}

// Archive a card by marking it closed
export async function archiveCard(cardId) {
  return trelloRequest(`/cards/${cardId}?closed=true`, 'PUT');
}

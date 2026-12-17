import { API_CONFIG } from '../config/api-config.js';
import { trelloRequest } from '../api/trello-request.js';

// Fetch board details, open lists, and visible cards in parallel
export async function getBoardData() {
  const boardId = API_CONFIG.boardId;

  const [board, lists, cards] = await Promise.all([
    trelloRequest(`/boards/${boardId}`),
    trelloRequest(`/boards/${boardId}/lists?filter=open`),
    trelloRequest(`/boards/${boardId}/cards?filter=visible`),
  ]);

  return {
    board: board,
    lists: lists,
    cards: cards,
  };
}

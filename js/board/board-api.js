import { API_CONFIG } from '../config/api-config.js';
import { trelloRequest } from '../api/trello-request.js';

// Fetch board details, open lists, and visible cards
export async function getBoardData() {
  const boardId = API_CONFIG.boardId;

  const board = await trelloRequest(`/boards/${boardId}`);
  const lists = await trelloRequest(`/boards/${boardId}/lists?filter=open`);
  const cards = await trelloRequest(`/boards/${boardId}/cards?filter=visible`);

  return {
    board: board,
    lists: lists,
    cards: cards,
  };
}

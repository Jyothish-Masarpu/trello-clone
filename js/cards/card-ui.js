import { createElement } from '../utils/dom.js';

// Build one clean Trello-style card: click anywhere to open modal
export function createCardElement(card, handlers) {
  const cardElement = createElement('article', 'card-item');
  const cardTitle = createElement('p', 'card-title', card.name);

  cardElement.addEventListener('click', () => {
    handlers.onOpenCard(card);
  });

  cardElement.appendChild(cardTitle);
  return cardElement;
}

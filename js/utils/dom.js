// Create an HTML element with optional class name and text
export function createElement(tagName, className = '', text = '') {
  const element = document.createElement(tagName);

  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  return element;
}

// Clear all child elements inside a container
export function clearElement(container) {
  container.innerHTML = '';
}

// Check that the text is not empty or only spaces
export function isValidText(text) {
  return typeof text === 'string' && text.trim().length > 0;
}

import { API_CONFIG } from '../config/api-config.js';

// Send a request to Trello with the Authorization header
export async function trelloRequest(endpoint, method = 'GET') {
  const fullUrl = `${API_CONFIG.baseUrl}${endpoint}`;

  try {
    const response = await fetch(fullUrl, {
      method: method,
      headers: {
        Authorization: `OAuth oauth_consumer_key="${API_CONFIG.apiKey}", oauth_token="${API_CONFIG.apiToken}"`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Trello request failed with status ${response.status}`);
    }

    const responseText = await response.text();
    return responseText ? JSON.parse(responseText) : null;
  } catch (error) {
    console.error(`API Error [${method} ${endpoint}]:`, error);
    throw error; // Re-throw so app.js / checklist-ui.js can show the error to the user
  }
}

// 6b22b7a1f696eba1407c6d92

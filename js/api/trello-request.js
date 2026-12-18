import { API_CONFIG } from '../config/api-config.js';

export async function trelloRequest(endpoint, method = 'GET') {
  const useProxy = !API_CONFIG.apiKey;
  const url = useProxy
    ? `/api/trello?endpoint=${encodeURIComponent(endpoint)}`
    : `${API_CONFIG.baseUrl}${endpoint}`;

  const headers = {
    Accept: 'application/json',
  };

  if (!useProxy) {
    headers.Authorization = `OAuth oauth_consumer_key="${API_CONFIG.apiKey}", oauth_token="${API_CONFIG.apiToken}"`;
  }

  const response = await fetch(url, { method, headers });
  const responseText = await response.text();

  if (!response.ok) {
    console.error(`Trello API error (${response.status}):`, responseText);
    throw new Error(`Trello request failed with status ${response.status}`);
  }

  return responseText ? JSON.parse(responseText) : null;
}

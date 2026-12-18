module.exports = async function handler(req, res) {
  const { TRELLO_API_KEY, TRELLO_API_TOKEN, TRELLO_BOARD_ID } = process.env;
  const raw = req.query.endpoint || '';

  if (
    !/^\/(boards\/__BOARD_ID__|lists|cards|checklists)/.test(raw) ||
    raw.includes('..')
  ) {
    return res.status(403).send('Not allowed');
  }

  const trelloRes = await fetch(
    `https://api.trello.com/1${raw.replaceAll('__BOARD_ID__', TRELLO_BOARD_ID)}`,
    {
      method: req.method,
      headers: {
        Accept: 'application/json',
        Authorization: `OAuth oauth_consumer_key="${TRELLO_API_KEY}", oauth_token="${TRELLO_API_TOKEN}"`,
      },
    },
  );

  res.status(trelloRes.status).send(await trelloRes.text());
};

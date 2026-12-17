# Trello Clone

A Trello clone built using HTML, CSS, and Vanilla JavaScript. It uses the official Trello REST API to manage boards, lists, cards, checklists, and checklist items.

## Technologies Used

- HTML
- CSS
- Vanilla JavaScript (ES Modules)
- Trello REST API
- Fetch API

## Features

### Board

- Display board details.
- Display all lists and their cards.
- Sync board data using the Sync button.
- Display the board's Trello background dynamically.

### Lists

- Display all lists in a board.
- Create a new list.
- Rename a list by clicking its title.
- Archive a list.

### Cards

- Display all cards in a list.
- Create a new card.
- Rename a card by clicking its title.
- View card details in a modal.
- Archive a card.

### Checklists

- Display all checklists in a card.
- Create a new checklist.
- Rename a checklist.
- Delete a checklist.

### Checklist Items

- Display all checklist items.
- Create a new checklist item.
- Rename a checklist item.
- Mark an item as complete or incomplete.
- Delete a checklist item.

## Project Structure

```text
trello-clone/
│
├── .gitignore
├── index.html
├── README.md
│
├── css/
│   ├── board.css
│   ├── modal.css
│   ├── reset.css
│   ├── responsive.css
│   └── style.css
│
└── js/
    ├── api/
    │   └── trello-request.js
    ├── app.js
    ├── board/
    │   ├── board-api.js
    │   └── board-ui.js
    ├── cards/
    │   ├── card-api.js
    │   └── card-ui.js
    ├── checklists/
    │   ├── checkitem-ui.js
    │   ├── checklist-api.js
    │   └── checklist-ui.js
    ├── config/
    │   ├── api-config.example.js
    │   └── api-config.js
    ├── lists/
    │   ├── list-api.js
    │   └── list-ui.js
    └── utils/
        ├── dom.js
        └── validation.js
```

## Setup and Installation

1. Clone the repository:

```bash
git clone https://gitlab.com/mountblue/39.3/jyothish/trello-clone.git
```

2. Navigate to the project folder:

```bash
cd trello-clone
```

3. Create the local configuration file:

```bash
cp js/config/api-config.example.js js/config/api-config.js
```

4. Add your Trello API Key, API Token, and Board ID to `js/config/api-config.js`.

5. Run the project using a local development server, such as VS Code Live Server.

**Note:** This project uses JavaScript ES Modules, so it must run through a local server instead of opening `index.html` directly.

## Trello API Resources

- [Generate Trello API Key](https://trello.com/app-key)
- [Trello REST API Documentation](https://developer.atlassian.com/cloud/trello/rest/)
- [Getting Started with Trello API](https://developer.atlassian.com/cloud/trello/guides/rest-api/api-introduction/)

## Learning Objectives

- Understand REST API integration.
- Work with Fetch API and `async/await`.
- Practice DOM manipulation and event handling.
- Understand JavaScript ES Modules.
- Separate API logic from UI logic.
- Perform create, read, update, and archive operations.
- Handle asynchronous operations and errors.
- Build a responsive web application.

## Security

The `api-config.js` file contains local Trello credentials and is excluded from Git using `.gitignore`.

Only commit `api-config.example.js`. Never commit your actual API Key or Token.

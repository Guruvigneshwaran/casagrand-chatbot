# Casagrand Home Assistant

A full-stack home-assistant demo built with React, Vite, Recharts, and a small Node.js API. Project cards and charts are loaded from backend mock data.

For a detailed explanation of every source file and component stylesheet, see [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).

## Requirements

Install the following before starting:

- [Node.js](https://nodejs.org/) version 20 or newer
- npm, which is included with Node.js

Check that they are installed:

```powershell
node --version
npm --version
```

## Start the app

Open a terminal in the `casagrand-chatbot` directory, then install the dependencies:

```powershell
npm install
```

Start the frontend and backend development servers together:

```powershell
npm run dev
```

Vite will print a local address, usually:

```text
http://localhost:5173/
```

Open that address in a browser. The development server automatically refreshes the page when source files change.

The mock API runs at `http://localhost:3001/api/demo-data`. Edit its data in `server/data/demo-data.json`.

## Create a production build

Run:

```powershell
npm run build
```

The optimized website will be generated in the `dist` directory. The existing hosting configuration publishes this directory.

## Preview the production build

After building, run the Node server:

```powershell
npm start
```

Open the local URL printed by Vite, usually:

```text
http://localhost:3001/
```

## Available commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the React app and mock API |
| `npm run dev:frontend` | Start only Vite (expects the API on port 3001) |
| `npm run server` | Start the API and serve an existing build |
| `npm run build` | Generate the production files in `dist` |
| `npm start` | Serve the API and production build on port 3001 |

## Project structure

```text
casagrand-chatbot/
├── src/
│   ├── App.jsx          # React components and chatbot behavior
│   ├── main.jsx         # React application entry point
│   ├── styles.css       # Component stylesheet imports
│   ├── components/
│   │   └── styles/      # Component-specific CSS files
│   └── data/            # Demo chart and project data
├── dist/                # Generated production website
├── index.html           # Vite HTML entry point
├── package.json         # Dependencies and npm commands
├── vite.config.js       # Build configuration
└── README.md
```

## Editing the app

- Edit the interface and chatbot logic in `src/App.jsx`.
- Edit component styling in `src/components/styles`. The `src/styles.css` file imports the component styles in cascade order.
- Do not edit the generated files in `dist` directly because `npm run build` replaces them.
- Run `npm run build` after making changes when you need updated deployment files.

## Chat history

Chat sessions are stored in the browser's local storage. They remain available after refreshing the page on the same browser and device. Clearing site data will remove the saved conversations.


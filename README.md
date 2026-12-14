# Casagrand Home Assistant

A React chatbot interface built with Vite and Recharts. It includes persistent chat history, multiple chat sessions, responsive layouts, property cards, and interactive price and availability charts.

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

## Start the React app

Open a terminal in the `casagrand-chatbot` directory, then install the dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Vite will print a local address, usually:

```text
http://localhost:5173/
```

Open that address in a browser. The development server automatically refreshes the page when source files change.

## Create a production build

Run:

```powershell
npm run build
```

The optimized website will be generated in the `dist` directory. The existing hosting configuration publishes this directory.

## Preview the production build

After building, run:

```powershell
npm run preview
```

Open the local URL printed by Vite, usually:

```text
http://localhost:4173/
```

## Available commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the React development server |
| `npm run build` | Generate the production files in `dist` |
| `npm run preview` | Preview the production build locally |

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


# Casagrand Chatbot Project Structure

This document explains what each project file does, where each styled component appears in the chatbot, and which files should be edited directly.

## Main folder structure

```text
casagrand-chatbot/
├── .git/
├── .openai/
│   └── hosting.json
├── dist/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── node_modules/
├── public/
│   └── backend/
│       └── demo-data.json
├── src/
│   ├── components/
│   │   ├── Charts.jsx
│   │   ├── ChatHeader.jsx
│   │   ├── Composer.jsx
│   │   ├── HistoryPanel.jsx
│   │   ├── Icon.jsx
│   │   ├── Message.jsx
│   │   └── styles/
│   │       ├── Base.css
│   │       ├── Charts.css
│   │       ├── ChatShell.css
│   │       ├── Composer.css
│   │       ├── Feedback.css
│   │       ├── History.css
│   │       ├── Launcher.css
│   │       ├── Messages.css
│   │       └── Responsive.css
│   ├── App.jsx
│   ├── constants.js
│   ├── hooks/
│   │   └── useDemoData.js
│   ├── main.jsx
│   ├── styles.css
│   └── utils/
│       ├── chat.js
│       └── property.js
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

## Component style files

The component CSS files are inside `src/components/styles`. The file `src/styles.css` imports them in the correct cascade order. `src/main.jsx` imports `src/styles.css`, which connects all component styles to the React application.

The connection is:

```text
main.jsx
  └── styles.css
        ├── Base.css
        ├── Launcher.css
        ├── ChatShell.css
        ├── Messages.css
        ├── Charts.css
        ├── Composer.css
        ├── History.css
        ├── Feedback.css
        └── Responsive.css
```

### `Base.css`

Contains styles shared by the whole application:

- Brand colors such as wine, gold, and background colors
- Default font settings
- Global box sizing
- Default button, textarea, SVG, and keyboard-focus behavior

It does not represent one visible box. It provides the shared visual foundation used by every other component.

### `Launcher.css`

Controls the small minimized chatbot button in the bottom-right corner.

Visible elements include:

- “Need help finding a home?”
- “Chat with Casa”
- Chat icon
- Green online indicator

Edit this file to change the minimized button's size, spacing, colors, icon size, or shadow.

### `ChatShell.css`

Controls the main chatbot window and its top sections.

Visible elements include:

- Main rounded chatbot container
- Casa header and logo
- Online assistant label
- History, new chat, delete, expand, and minimize buttons
- Session number row
- Private indicator

Edit this file to change the chatbot width, height, header design, top buttons, or session strip.

### `Messages.css`

Controls the scrollable conversation area.

Visible elements include:

- User message bubbles
- Casa response bubbles
- Casa avatar beside responses
- Message timestamps
- Animated typing dots

Edit this file to change message colors, spacing, bubble shapes, font sizes, or typing animation.

### `Charts.css`

Controls property cards and Recharts presentation inside Casa's responses.

Visible elements include:

- Project result cards
- Price comparison visualization
- Home availability visualization
- Six-month price movement visualization
- Chart headings, legends, hover tooltips, and help text

The visualization behavior is defined in `src/components/Charts.jsx`, and its datasets come from `public/backend/demo-data.json`. This CSS file controls their surrounding layout and visual appearance.

### `Composer.css`

Controls the bottom input area of the chatbot.

Visible elements include:

- Find a home, Compare prices, View availability, and Market trends buttons
- Message text box
- Send button
- “Casa may make mistakes” notice

Edit this file to change the prompt buttons, input field, send button, spacing, or footer text styling.

### `History.css`

Controls the conversation-history drawer that opens from the left side of the chatbot.

Visible elements include:

- Conversation history heading
- Start a new conversation button
- Previous chat rows
- Active chat indicator
- Delete buttons
- Dark backdrop behind the drawer

Edit this file to change the drawer width, chat rows, active state, or delete-button appearance.

### `Feedback.css`

Controls temporary feedback and confirmation interfaces.

Visible elements include:

- “New chat started” and similar toast messages
- Clear-conversation confirmation window
- Dialog backdrop
- Keep chat and Clear chat buttons

### `Responsive.css`

Contains layout adjustments for different screen sizes and states.

It controls:

- Maximized chatbot layout
- Mobile and small-screen sizes
- Narrow-screen header buttons
- Mobile history drawer width
- Reduced-motion accessibility behavior

Keep responsive overrides after the other component styles so they can correctly override the default desktop rules.

## React source files

### `src/main.jsx`

This is the React entry point. It finds the `<div id="root">` element in `index.html`, starts React, renders `App`, and imports the stylesheet entry file.

### `src/App.jsx`

This is the main chatbot state and orchestration component, including:

- Chat messages and automatic responses
- Multiple conversation sessions
- Browser local-storage history
- New, clear, delete, expand, and minimize actions
- Quick-action buttons
- Typing indicator and toast messages

Presentation, charts, and reusable logic are split into `src/components`, `src/hooks`, and `src/utils` so this file stays focused.

### `public/backend/demo-data.json`

Contains the demonstration project and trend data fetched directly by the frontend.

- Project details
- Starting-price comparison values
- Available home counts
- Monthly price movement values

Update this file when you want to change the sample properties or visualization values without changing the React component code. Vite serves files from `public`, and includes this file in production builds.

### Extracted React files

`components/` contains the visible interface pieces and Recharts charts. `hooks/useDemoData.js` loads the static JSON data. `utils/chat.js` contains conversation and storage helpers, while `utils/property.js` contains property filtering and formatting helpers.

## Vite and npm files

### `vite.config.js`

Vite is the development server and production build tool used by this React app. `vite.config.js` controls how Vite works for this project.

This project's configuration does the following:

- Enables React support through `@vitejs/plugin-react`
- Uses relative asset paths through `base: './'`, allowing `dist/index.html` to find its JavaScript and CSS files
- Places production files in the `dist` directory
- Clears the old `dist` contents before each new build
- Keeps the generated CSS readable instead of minifying it
- Names the generated files `app.js` and `styles.css`

Vite reads this file when running:

```powershell
npm run dev
npm run build
npm run preview
```

### `package.json`

Defines the project name, npm commands, and required packages.

Important dependencies include:

- `react` for the interface
- `react-dom` for rendering React in the browser
- `recharts` for interactive data visualizations
- `vite` for development and production builds
- `@vitejs/plugin-react` for React support in Vite

### `package-lock.json`

Records the exact versions of every installed npm package and its dependencies. This makes installations consistent across different computers.

Do not manually edit this file. npm updates it when running commands such as:

```powershell
npm install
```

## Why there are two `package-lock.json` files

There are currently two lock files in the workspace:

```text
New folder/package-lock.json
New folder/casagrand-chatbot/package-lock.json
```

The file inside `casagrand-chatbot` is the real lock file for this React project. It contains the installed React, Vite, and Recharts dependency information.

The file in the parent `New folder` directory is only 89 bytes and contains no packages. It was most likely created because an npm command was previously run from the parent directory. It is not used when commands are run inside `casagrand-chatbot`.

Always open the terminal in this directory before running npm commands:

```text
C:\Users\D3FALUT\Desktop\WORK\New folder\casagrand-chatbot
```

## Other project files and folders

### `index.html`

The source HTML entry used by Vite. It contains the React root element and loads `src/main.jsx`.

Run it through Vite using `npm run dev`. Do not open the source `index.html` through a basic Live Server because Live Server does not process JSX like Vite does.

### `dist/`

Contains the generated production website created by:

```powershell
npm run build
```

Files include:

- `dist/index.html`: production HTML entry
- `dist/app.js`: optimized React application bundle
- `dist/styles.css`: combined production stylesheet

Do not edit files in `dist` manually. A future build will replace them. Edit files under `src`, then rebuild.

### `node_modules/`

Contains the downloaded npm packages needed by the project. It is generated by `npm install` and can be recreated from `package.json` and `package-lock.json`.

This folder should not be committed to Git.

### `.gitignore`

Tells Git which generated or local files should not be committed.

The current rules ignore:

```text
node_modules/
.vite/
*.log
```

- `node_modules/` contains installed dependencies
- `.vite/` contains Vite's temporary cache
- `*.log` ignores generated log files

### `.git/`

Contains Git's internal history and repository configuration. Do not manually edit or delete files inside it.

### `.openai/hosting.json`

Contains the hosting project identifier and tells the hosting system to publish the `dist` directory as a static website.

### `README.md`

Contains the short setup instructions for installing dependencies, starting the development server, building the project, and previewing the production build.

## Which files should normally be edited?

Use this guide when making changes:

| Goal | File or folder |
| --- | --- |
| Change chatbot behavior or text | `src/App.jsx` |
| Change demo project or price data | `public/backend/demo-data.json` |
| Change charts or message rendering | `src/components/Charts.jsx` or `src/components/Message.jsx` |
| Change data loading | `src/hooks/useDemoData.js` |
| Change component appearance | `src/components/styles/` |
| Change stylesheet import order | `src/styles.css` |
| Change npm commands or dependencies | `package.json` |
| Change build output behavior | `vite.config.js` |
| Update setup instructions | `README.md` |
| Generate deployment files | Run `npm run build` |


# Taskpilot

A todo and expense tracker. Users sign in with Google, keep their todos and expenses in separate lists, and see the same
data on every device.

Built with Angular 21, Tailwind CSS 4 and Firebase, and hosted on Vercel.

- [Getting started](#getting-started)
- [Commands](#commands)
- [What is used for what](#what-is-used-for-what)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Pages](#pages)
- [Data in Firestore](#data-in-firestore)
- [Styling](#styling)
- [Icons](#icons)
- [Testing](#testing)
- [Configuration and deployment](#configuration-and-deployment)
- [Known leftovers](#known-leftovers)

## Getting started

You need Node.js 20.19+, 22.12+ or 24+.

```bash
npm install
npm start
```

Open http://localhost:4200. The local app uses the live Firebase project, so lists you create there are real data.

The feedback form doesn't work with `npm start`, because its API only runs on Vercel. It shows its error message instead.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Starts the development server and reloads on every change |
| `npm run build` | Makes the production build in `dist/to-do-notes` |
| `npm run watch` | Makes a development build and rebuilds on every change |
| `npm test` | Runs the unit tests in Chrome |
| `npm run serve:ssr:toDoNotes` | Runs the production build on http://localhost:4000 |

The last command needs a build first, and the host names it may answer to:

```bash
# Git Bash, macOS, Linux
NG_ALLOWED_HOSTS=localhost npm run serve:ssr:toDoNotes

# PowerShell
$env:NG_ALLOWED_HOSTS = "localhost"; npm run serve:ssr:toDoNotes
```

## What is used for what

### In the app

| Package | Used for | Where |
|---|---|---|
| `@angular/*` | The app itself: components, routing, forms, HTTP | `src/app` |
| `@angular/ssr`, `@angular/platform-server`, `express` | Building pages on the server before the browser takes over | `server.ts`, `src/main.server.ts` |
| `firebase`, `@angular/fire` | Google sign-in and the Firestore database | `src/app/services`, `src/app/guards`, `src/app/app.config.ts` |
| `tailwindcss`, `@tailwindcss/postcss`, `postcss` | All styling | `src/styles.css`, `.postcssrc.json`, templates |
| `@lucide/angular` | Icons | Imported by each component that shows one |
| `primeng`, `@primeuix/themes`, `@angular/cdk` | The date picker, the only PrimeNG component in use | `src/app/components/date-picker` |
| `nodemailer` | Sending feedback by email | `api/userFeedback.js` |
| `rxjs` | Route changes and HTTP responses | Used through Angular |
| `zone.js` | Tells Angular when to update the page | `angular.json` |
| `tslib` | Helper functions for the compiled TypeScript | Added by the compiler |

### For development

| Package | Used for |
|---|---|
| `@angular/cli`, `@angular-devkit/build-angular`, `@angular/compiler-cli` | Development server, builds and tests |
| `typescript`, `@types/*` | Type checking |
| `karma*`, `jasmine-core` | Running and writing unit tests |
| `firebase-tools` | Deploying the Firestore rules |

## How it works

```mermaid
flowchart LR
  Page[Pages and components] --> Sync[Sync services]
  Sync <--> Cache[Offline copy in the browser]
  Cache <--> Firestore[(Firestore)]
  Page --> Auth[Auth service] <--> Google[Firebase sign-in]
  Page --> Api[api/userFeedback] --> Mail[Gmail]
```

**Sign-in.** `AuthService` opens the Google popup and keeps the current user in a signal. After signing in, the user goes
to the expense page. `authGuard` sends signed-out visitors to the home page.

**Reading data.** `TodoSyncService` and `ExpenseSyncService` listen to the user's lists in Firestore and keep them in
signals. When a list changes on any device, the signal changes and the page updates by itself.

**Saving data.** Components never write to Firestore directly. They call `add...`, `update...` or `delete...` on a sync
service. Tasks and expenses are stored inside their list, so changing one row saves all the rows of that list.

**Offline.** Firestore keeps a copy in the browser. If the connection drops while the app is open, changes are saved in
that copy and sent when the connection returns. The page shows a red bar while offline.

**Server rendering.** Pages are first built on the server, then again in the browser. The sign-in is stored only in the
browser, so the server never knows the user. That's why `authGuard` lets every page through on the server and does the
real check in the browser. Code that uses `window`, `localStorage` or similar must check that it exists first.

**Old local data.** Early versions saved lists in `localStorage`. `LocalDataMigrationService` moves them to Firestore once
per browser.

**Feedback.** The form posts to `/api/userFeedback`, a Vercel function that emails the message. It doesn't include who
sent it.

## Project structure

```text
api/userFeedback.js      Vercel function that emails feedback
firestore.rules          Who may read and write what in Firestore
server.ts                Express server for server rendering
src/
  main.ts                Starts the app in the browser
  main.server.ts         Starts the app on the server
  styles.css             Tailwind setup, colours and shared classes
  testing/               Fake services for the unit tests
  app/
    app.config.ts        Firebase, PrimeNG and router setup
    app.routes.ts        Addresses and the page each one opens
    components/          Pages and their parts
    directives/          autoResize: grows a textarea with its text
    guards/              Who may open which page
    services/            Sign-in, data and messages
```

### Components

| Component | What it is |
|---|---|
| `nav` | Top bar and mobile menu |
| `home` | Landing page |
| `about` | What the app offers |
| `login` | Separate sign-in page. Nothing links to it, as the home page and top bar open the popup directly |
| `create-new-todo` | The todo and expense page: creates lists and changes their order |
| `todo-list`, `expense-list` | One list with its rows |
| `list-actions` | Move up, move down and delete buttons of a list |
| `row-menu` | Edit and delete for a todo or expense: two icons, or a ⋮ button with a floating menu on phones |
| `recent` | List titles on the left, on large screens |
| `feedback` | Feedback form: a card on large screens, a popup on small ones |
| `date-picker` | PrimeNG date picker with the app's styling |
| `confirm-dialog` | Asks before deleting |
| `page-not-found` | Shown for unknown addresses |
| `contact` | Placeholder, not finished |

### Services

| Service | What it does |
|---|---|
| `auth.service.ts` | Sign in, sign out, current user |
| `todo-sync.service.ts` | Reads and saves todo lists |
| `expense-sync.service.ts` | Reads and saves expense lists |
| `notice.service.ts` | Success and error messages on the todo and expense page |
| `local-data-migration.service.ts` | Moves old `localStorage` lists to Firestore |

## Pages

| Address | Page | Who can open it |
|---|---|---|
| `/` | Home | Everyone |
| `/add/todo` | Todos | Signed-in users |
| `/add/expense` | Expenses | Signed-in users |
| `/about` | About | Signed-in users |
| `/contact` | Contact | Signed-in users |
| `/login` | Login | Signed-out users; others go to `/add/todo` |
| anything else | Page not found | Everyone |

## Data in Firestore

Each user has their own lists. `firestore.rules` allows users to read and write only what is under their own id.

```text
users/{userId}/todoLists/{listId}
users/{userId}/expenseLists/{listId}
```

Dates are saved as milliseconds (`Date.now()`).

**Both kinds of list**

| Field | Meaning |
|---|---|
| `title` | Name of the list |
| `date` | Date picked for the list, or the day it was created |
| `order` | Position on the page, starting at 0 |
| `updatedAt` | Last change |
| `isTitle` | Always `true`, kept from earlier versions |

**Todo lists** also have `tasks`, each with:

| Field | Meaning |
|---|---|
| `todo` | Text |
| `pri` | `High`, `Medium` or `Low` |
| `done` | Finished or not |

**Expense lists** also have:

| Field | Meaning |
|---|---|
| `maxExpenseAmount` | The spending limit, or the text `Set max. amount` when there is none |
| `maxExpenseEditable` | `true` when a limit is set |
| `totalExpense` | Not used. The page adds up the total itself |
| `expenses` | The rows, each with `expense` (text), `expenseAmount`, `date` and `done` |

In an expense, `done: true` means it's a **saving**, so it isn't counted as spending.

The types are in `todo.model.ts` and `expense.model.ts`, in `src/app/components/create-new-todo`. The `...View` types add
fields such as `isUpdate` (the row is being edited), which exist only on the page and are never saved.

A user can have up to 30 todo lists and 30 expense lists (`MAX_LISTS` in `create-new-todo.component.ts`).

## Styling

Tailwind 4 has no `tailwind.config.js`. Everything is set in `src/styles.css`:

- **Colours** are in the `@theme` block. `--color-brand` gives you `bg-brand`, `text-brand`, `border-brand` and so on.
- **Shared classes** such as `field`, `btn-light` and `icon-btn` are in `@layer components`.
- **Layer order** keeps PrimeNG's styles below Tailwind's classes. The same order is set in `app.config.ts`, so change
  both together.

Tailwind is mobile first. A class without a prefix applies to every screen, and `sm:`, `md:` and `lg:` apply from 640px,
768px and 1024px **upwards**.

Text fields use `max-md:focus:text-base` because iPhones zoom the page in when a focused field has text under 16px.

## Icons

Find an icon on [lucide.dev/icons](https://lucide.dev/icons), then import it in the component that shows it:

```ts
import { LucideStar } from '@lucide/angular';

@Component({
  imports: [LucideStar],
  // ...
})
```

```html
<svg lucideStar class="size-4"></svg>
```

The class sets the size, and the colour follows the text colour. Buttons with only an icon need a `title` or `aria-label`.

## Testing

```bash
npm test
```

To run the tests once without opening a browser window:

```bash
npx ng test --watch=false --browsers=ChromeHeadless
```

Tests are next to the code, in `*.spec.ts` files. They use the fake services in `src/testing/fake-services.ts`, so they
never touch Firebase.

## Configuration and deployment

**Firebase.** The project settings are in `src/app/app.config.ts`. They are meant to be public; the data is protected by
`firestore.rules`. After changing the rules, deploy them:

```bash
npx firebase login
npx firebase deploy --only firestore:rules
```

A new web address must also be added in the Firebase console under Authentication > Settings > Authorized domains, or
Google sign-in won't work there.

**Vercel.** The files in `api` run as Vercel functions. Feedback emails need these environment variables in the Vercel
project:

| Variable | Value |
|---|---|
| `EMAIL` | The Gmail address that sends and receives feedback |
| `PASSWORD` | A Gmail [app password](https://support.google.com/accounts/answer/185833) for that address, not the normal one |

Never commit these values.

## Known leftovers

- `cypress.config.ts`: Cypress isn't installed and there are no Cypress tests.
- `vite.config.ts`: the Angular CLI doesn't read this file.
- `@angular/platform-browser-dynamic`: no longer imported by the app.
- `contact`: the page is still a placeholder.

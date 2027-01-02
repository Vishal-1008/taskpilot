/** The technical documentation on the About page. Keep it in step with README.md */
export interface DocEntry {
  name: string;
  text: string;
  /** The same number is on the flowchart, see flowchart.component.ts */
  step?: number;
}

export const TECH_STACK: DocEntry[] = [
  { name: 'Angular 21', text: 'The app itself: pages, routing, forms and requests.' },
  { name: 'TypeScript', text: 'The language of the app, with types for all saved data.' },
  { name: 'Tailwind CSS 4', text: 'All styling. The colours and shared classes are in styles.css.' },
  { name: 'Firebase Authentication', text: 'Signing in with Google.' },
  { name: 'Cloud Firestore', text: 'The database, with live sync and an offline copy.' },
  { name: 'Angular SSR and Express', text: 'Build each page on the server before the browser takes over.' },
  { name: 'PrimeNG', text: 'Only the date picker.' },
  { name: 'Lucide', text: 'The icons.' },
  { name: 'Nodemailer', text: 'Sends feedback by email.' },
  { name: 'Vercel', text: 'Hosts the app and runs the feedback function.' },
  { name: 'Karma and Jasmine', text: 'Unit tests, with fake services instead of Firebase.' },
];

export const HOW_IT_WORKS: DocEntry[] = [
  { step: 1, name: 'Sign-in', text: 'authGuard checks if the visitor is signed in. If not, it sends them to the home page, where AuthService opens the Google popup.' },
  { step: 2, name: 'Reading', text: 'The sync services listen to the user\'s lists and keep them in signals, so the Todos and Expenses pages update by themselves.' },
  { step: 3, name: 'Saving', text: 'Components call a sync service and never write to Firestore directly. The change goes to a copy in the browser first, so the page updates at once. Rows are stored inside their list, so changing one saves the whole list.' },
  { step: 4, name: 'Offline', text: 'With a connection, the change is sent right away. Without one, it waits in that copy until the connection is back.' },
  { step: 5, name: 'Syncing', text: 'Firestore only accepts changes to the user\'s own lists. It then sends them to their other open devices.' },
  { name: 'Server rendering', text: 'The sign-in is stored in the browser, so the server never knows the user. authGuard therefore runs its check only in the browser.' },
  { name: 'Feedback', text: 'The form posts to a Vercel function, which emails the message without the sender\'s name.' },
];

export const PROJECT_STRUCTURE: DocEntry[] = [
  { name: 'src/app/components', text: 'The pages and their parts. create-new-todo is the page for both todos and expenses.' },
  { name: 'src/app/services', text: 'Sign-in, saving data, and the messages shown on the page.' },
  { name: 'src/app/guards', text: 'Who may open which page.' },
  { name: 'src/app/directives', text: 'autoResize makes a text box grow with its text.' },
  { name: 'src/app/app.routes.ts', text: 'The addresses and the page each one opens.' },
  { name: 'src/app/app.config.ts', text: 'Setup of Firebase, PrimeNG and the router.' },
  { name: 'src/styles.css', text: 'Tailwind setup, colours and shared classes.' },
  { name: 'api/userFeedback.js', text: 'The function that emails feedback.' },
  { name: 'firestore.rules', text: 'Users can only read and write their own lists.' },
  { name: 'server.ts', text: 'The Express server for server rendering.' },
];

export const DATA_MODEL: DocEntry[] = [
  { name: 'users/{userId}/todoLists', text: 'One document per todo list.' },
  { name: 'users/{userId}/expenseLists', text: 'One document per expense list.' },
  { name: 'title, date, order', text: 'On every list: its name, its date and its position on the page.' },
  { name: 'tasks', text: 'The rows of a todo list, each with todo (text), pri (priority) and done.' },
  { name: 'expenses', text: 'The rows of an expense list, each with expense (text), expenseAmount, date and done. Here done means it\'s a saving.' },
  { name: 'maxExpenseAmount', text: 'The spending limit of an expense list.' },
];

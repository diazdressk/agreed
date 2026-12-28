import type { Texts } from '.';

const errors: Texts['errors'] = {
  EMPTY_TEXT: {
    title: 'There is no meeting text',
    hint: 'Paste the transcript into the field and try again.',
  },
  TEXT_TOO_LONG: {
    title: 'The text is too long',
    hint: 'Split the transcript into parts and process them one by one.',
  },
  BUSY: {
    title: 'The service is busy',
    hint: 'Too many requests at once. Wait a few minutes and try again.',
  },
  LIMIT_REACHED: {
    title: 'The usage limit is reached',
    hint: 'The budget for language model requests has run out. Let the author of this app know, and they will top it up.',
  },
  TIMEOUT: {
    title: 'This took too long',
    hint: 'Try again. If that does not help, split the text into parts.',
  },
  BAD_ANSWER: {
    title: 'The text could not be processed',
    hint: 'The model returned an incomplete answer. Trying again usually helps.',
  },
  UNAVAILABLE: {
    title: 'The service is not responding',
    hint: 'Try again in a minute.',
  },
  NOT_CONFIGURED: {
    title: 'The app is not set up yet',
    hint: 'The server has no access to the language model. Let the author of this app know.',
  },
  OFFLINE: {
    title: 'No connection to the server',
    hint: 'Check your internet connection and try again.',
  },
};

export const en: Texts = {
  name: 'Agreed',
  pageTitle: 'Agreed: a summary and tasks from your meeting',
  pageDescription:
    'Paste a meeting transcript and get a short summary and a list of tasks with owners.',

  headline: 'What you agreed on and who does what',
  lead: 'Paste a meeting transcript and get a summary and a list of tasks. Each one shows the place in the conversation it came from.',
  demo: {
    label: 'Example: lines from a meeting and the tasks found in them',
    lines: [
      { speaker: 'Megan', said: 'Where are we with payments?' },
      { speaker: 'Tom', said: 'Refunds are failing, I’ll fix them by Wednesday.' },
      { speaker: 'Laura', said: 'And I’ll finish the profile screen.' },
    ],
    tasks: [
      { owner: 'Tom', title: 'Fix refunds', deadline: 'by Wednesday' },
      { owner: 'Laura', title: 'Finish the profile screen', deadline: null },
    ],
  },

  transcript: 'Meeting text',
  placeholder: 'Paste the transcript here',
  examples: 'Or start with an example',
  submit: 'Summarize meeting',
  submitAgain: 'Summarize again',
  clear: 'Clear',
  restore: 'Restore text',
  changed: 'The text has changed, the notes are still the old ones.',
  unchanged: 'Change the text first.',
  privacy: 'Your text is sent to Claude. We do not store it ourselves.',
  shortcut: 'or Ctrl + Enter',
  emptyText: 'Add the meeting text first: there is nothing to work with yet.',
  tooLong: (length, max) =>
    `The text is too long: ${length.toLocaleString('en')} characters, and the limit is ${max.toLocaleString('en')}.`,

  loading: 'Reading the meeting',
  loadingHint: 'Looking for decisions, tasks and owners. This usually takes a few seconds.',
  loadingLong: 'Still working. A long transcript can take up to a minute.',
  cancel: 'Cancel',

  errors,
  textIsSafe: 'Your text is still here, no need to paste it again.',
  retry: 'Try again',

  summary: 'Meeting summary',
  tasks: 'Tasks',
  noTasks: 'No tasks came up at this meeting.',
  noTasksHint: 'If that looks wrong, check that you pasted the whole transcript.',
  noOwner: 'No owner',
  deadline: 'Due',
  quote: (text) => `“${text}”`,
  noQuote: 'No exact quote was found in the text. Check this task yourself.',
  showSource: 'Show in the meeting text',
  showTask: 'Show the task',
  copy: { idle: 'Copy notes', copied: 'Copied', failed: 'Could not copy' },
  editText: 'Edit text',
  startOver: 'New meeting',
  toTop: 'Back to top',
  toTask: 'Back to task',
  home: 'Home',
};

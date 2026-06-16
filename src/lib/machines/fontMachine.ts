import { createMachine, assign } from 'xstate';

export const fontMachine = createMachine({
  id: 'font',
  initial: 'idle',
  context: {
    text: 'Font Creator',
    size: 64,
    weight: 400,
    commands: [],
    selectedFont: null,
  },
  states: {
    idle: {
      on: {
        TOGGLE_COMMANDS: 'searching',
        UPDATE_TEXT: {
          actions: assign({ text: ({ event }) => event.value }),
        },
      },
    },
    searching: {
      on: {
        TOGGLE_COMMANDS: 'idle',
        SELECT_FONT: {
          target: 'idle',
          actions: assign({ selectedFont: ({ event }) => event.font }),
        },
      },
    },
  },
});

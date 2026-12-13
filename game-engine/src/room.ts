// The room's content. This file never leaves the server: answers live here,
// and nothing the engine returns ever includes them.
export interface Puzzle {
  id: string;
  title: string;
  prompt: string;
  answers: string[]; // accepted answers, compared after normalising
  hints: string[];
  requires: string[]; // puzzles that must be solved first
}

export const ROOM = {
  id: "locked-lab",
  name: "The Locked Lab",
  intro: "The lab door slammed shut behind you. The keypad wants a code. Find it before the night guard does.",
  puzzles: [
    {
      id: "clock",
      title: "The stopped clock",
      prompt: "The wall clock stopped when the lab closed. A note on the desk says: 'Closed at quarter past eight, evening.' Enter the time as four digits (HHMM).",
      answers: ["2015"],
      hints: ["Evening means the 24-hour clock.", "Quarter past eight in the evening is 20:15."],
      requires: [],
    },
    {
      id: "cipher",
      title: "The scrambled note",
      prompt: "A sticky note reads 'BCRA FRFNZR'. A poster on the wall says: 'Rotate every letter by 13.'",
      answers: ["open sesame"],
      hints: ["This is ROT13: A becomes N, B becomes O, and so on.", "B becomes O and C becomes P. Keep going."],
      requires: [],
    },
    {
      id: "riddle",
      title: "The whiteboard riddle",
      prompt: "I have keys but open no locks. I have space but no room. You can enter, but you can't go inside. What am I?",
      answers: ["keyboard", "a keyboard"],
      hints: ["Look at the desk.", "You type on it."],
      requires: [],
    },
    {
      id: "keypad",
      title: "The door keypad",
      prompt: "The keypad needs 3 digits. A note says: 'Last digit of the clock. Words in the note. Letters in the riddle.'",
      answers: ["528"],
      hints: ["The clock said 2015, the note has 2 words, the riddle answer has 8 letters.", "5, then 2, then 8."],
      requires: ["clock", "cipher", "riddle"],
    },
  ] as Puzzle[],
};

export const normalise = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

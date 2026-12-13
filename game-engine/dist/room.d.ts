export interface Puzzle {
    id: string;
    title: string;
    prompt: string;
    answers: string[];
    hints: string[];
    requires: string[];
}
export declare const ROOM: {
    id: string;
    name: string;
    intro: string;
    puzzles: Puzzle[];
};
export declare const normalise: (s: string) => string;

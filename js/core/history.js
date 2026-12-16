/**
 * history.js
 * Undo / redo / reset for the lab.
 * Stores a list of { state, label } and a pointer to the current one.
 * Doing something new after an undo discards the "future" (like any editor).
 */
export class History {
  constructor(initialState, label = 'Initial state') {
    this.items = [{ state: initialState, label }];
    this.index = 0;
  }
  get current() { return this.items[this.index]; }
  get canUndo() { return this.index > 0; }
  get canRedo() { return this.index < this.items.length - 1; }

  /** Record a new state (e.g. after a gate). Returns it. */
  push(state, label) {
    this.items = this.items.slice(0, this.index + 1);
    this.items.push({ state, label });
    this.index++;
    return this.current;
  }
  undo() { if (this.canUndo) this.index--; return this.current; }
  redo() { if (this.canRedo) this.index++; return this.current; }

  /** Labels up to and including the current step (for the history list). */
  get log() { return this.items.slice(0, this.index + 1).map((i) => i.label); }
}
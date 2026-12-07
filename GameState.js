export const GameStates = Object.freeze({
  MAIN_MENU: 'MAIN_MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER'
});

/**
 * Manages the current game state and notifies subscribers on transitions.
 */
export class GameStateManager {
  constructor(initialState = GameStates.MAIN_MENU) {
    this._currentState = initialState;
    this._previousState = null;
    this._listeners = new Set();
  }

  get current() {
    return this._currentState;
  }

  get previous() {
    return this._previousState;
  }

  is(state) {
    return this._currentState === state;
  }

  transitionTo(nextState) {
    if (!Object.values(GameStates).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    if (this._currentState === nextState) {
      return;
    }

    this._previousState = this._currentState;
    this._currentState = nextState;

    for (const listener of this._listeners) {
      listener(this._currentState, this._previousState);
    }
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  clearListeners() {
    this._listeners.clear();
  }
}

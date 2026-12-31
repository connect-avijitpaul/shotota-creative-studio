/* Design state with undo and redo. Snapshots are shallow copies, so photos are shared, never duplicated. */
Studio.store = (() => {
  const MAX_STEPS = 60;
  const MERGE_MS = 900;
  const listeners = [];

  const defaults = () => ({
    template: Studio.templates[0].id,
    size: 'square',
    background: 0,
    accent: 'signature',
    frame: 'double',
    hidden: [],            // decoration layers switched off
    photo: null,           // { image, width, height }
    zoom: 1, x: 0, y: 0,   // x and y are measured in frame radii, so they hold in every format
    name: '', employeeId: '',
    nameSize: 100, nameFont: 'jakarta', nameAlign: null, nameColor: 0,
  });

  let state;
  let past = [];
  let future = [];
  let lastKey = null;
  let lastTime = 0;

  const emit = () => listeners.forEach((fn) => fn(state));

  /* Changes that share a mergeKey in quick succession (typing, dragging, sliding) become one undo step. */
  function update(patch, mergeKey = null) {
    if (Object.keys(patch).every((k) => patch[k] === state[k])) return;
    const now = Date.now();
    if (!mergeKey || mergeKey !== lastKey || now - lastTime > MERGE_MS) {
      past.push(state);
      if (past.length > MAX_STEPS) past.shift();
    }
    lastKey = mergeKey;
    lastTime = now;
    future = [];
    state = { ...state, ...patch };
    emit();
  }

  function step(from, to) {
    if (!from.length) return;
    to.push(state);
    state = from.pop();
    lastKey = null;
    emit();
  }

  return {
    init() { state = defaults(); },
    get: () => state,
    update,
    undo: () => step(past, future),
    redo: () => step(future, past),
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    /* Reset drops history too, so the browser can free the employee's photo. */
    reset() { state = defaults(); past = []; future = []; lastKey = null; emit(); },
    subscribe: (fn) => listeners.push(fn),
  };
})();

export const guardMethod = (target, name, isAllowed) => {
  const hadOwn = Object.hasOwn(target, name);
  const previous = target[name];
  const original = previous;
  const guarded = function (...args) {
    if (!isAllowed(target)) return;
    return original.apply(this, args);
  };
  target[name] = guarded;
  return () => {
    if (hadOwn) {
      target[name] = previous;
      return;
    }
    delete target[name];
  };
};

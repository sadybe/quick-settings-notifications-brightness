export const runAll = (actions, message) => {
  const errors = actions.flatMap((action) => {
    try {
      action();
      return [];
    } catch (error) {
      return [error];
    }
  });
  if (errors.length > 0) throw new AggregateError(errors, message);
};

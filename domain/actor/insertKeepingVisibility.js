export const insertKeepingVisibility = (parent, child, index = -1) => {
  const { visible } = child;
  parent.insert_child_at_index(child, index);
  child.visible = visible;
};

/** Имитация element.classList: нужного для тестов набора методов хватает без браузера. */
export function createClassList() {
  const classes = new Set();
  return {
    add: (...names) => names.forEach((name) => classes.add(name)),
    remove: (...names) => names.forEach((name) => classes.delete(name)),
    contains: (name) => classes.has(name),
    toggle(name, force) {
      const on = force ?? !classes.has(name);
      if (on) classes.add(name);
      else classes.delete(name);
      return on;
    },
    /** Только для тестов: какие классы сейчас стоят. */
    list: () => [...classes],
  };
}

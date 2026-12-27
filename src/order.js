// One order for the whole site.

const listeners = new Set();

export const order = {
  items: [],

  add(item) {
    const qty = item.qty || 1;
    const same = this.items.find((it) => it.id === item.id);
    if (same) same.qty += qty;
    else this.items.push({ ...item, qty });
    this.emit();
  },

  remove(id) {
    this.items = this.items.filter((it) => it.id !== id);
    this.emit();
  },

  clear() {
    this.items = [];
    this.emit();
  },

  get count() {
    return this.items.reduce((s, it) => s + it.qty, 0);
  },

  get total() {
    return this.items.reduce((s, it) => s + it.price * it.qty, 0);
  },

  get weight() {
    return this.items.reduce((s, it) => s + it.weight * it.qty, 0);
  },

  subscribe(fn) {
    listeners.add(fn);
    fn(this);
  },

  emit() {
    listeners.forEach((fn) => fn(this));
  },
};

export function money(n) {
  return '$' + n.toFixed(2);
}

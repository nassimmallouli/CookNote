const stores = new Map();

function createMMKV({ id } = {}) {
  const key = id || 'default';
  if (!stores.has(key)) {
    stores.set(key, new Map());
  }
  const store = stores.get(key);

  return {
    getString: (name) => store.get(name) ?? undefined,
    set: (name, value) => {
      store.set(name, String(value));
    },
    remove: (name) => {
      store.delete(name);
    },
    clearAll: () => {
      store.clear();
    },
  };
}

module.exports = { createMMKV };
module.exports.default = { createMMKV };

const BootSplash = {
  hide: jest.fn(() => Promise.resolve()),
  show: jest.fn(() => Promise.resolve()),
  getVisibilityStatus: jest.fn(() => Promise.resolve('hidden')),
};

module.exports = BootSplash;
module.exports.default = BootSplash;

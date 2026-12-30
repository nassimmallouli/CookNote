const nodeCrypto = require('node:crypto');
const { Buffer } = require('node:buffer');

function randomUUID() {
  return nodeCrypto.randomUUID();
}

function randomBytes(size) {
  return nodeCrypto.randomBytes(size);
}

function pbkdf2(password, salt, iterations, keylen, digest, callback) {
  nodeCrypto.pbkdf2(password, salt, iterations, keylen, digest, (error, derivedKey) => {
    if (error) {
      callback(error);
      return;
    }

    callback(null, Buffer.from(derivedKey));
  });
}

function timingSafeEqual(a, b) {
  return nodeCrypto.timingSafeEqual(
    Buffer.from(a),
    Buffer.from(b),
  );
}

const mock = {
  randomUUID,
  randomBytes,
  pbkdf2,
  timingSafeEqual,
  Buffer,
};

module.exports = mock;
module.exports.default = mock;
module.exports.install = () => undefined;

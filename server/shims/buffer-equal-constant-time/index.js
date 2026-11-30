'use strict';
// Same API as buffer-equal-constant-time@1.0.1 (used by jsonwebtoken -> jws -> jwa), built on
// crypto.timingSafeEqual. The original crashes on Node 25+, where Buffer.SlowBuffer is gone.
var crypto = require('crypto');

function bufferEq(a, b) {
  if (!Buffer.isBuffer(a) || !Buffer.isBuffer(b)) return false;
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

bufferEq.install = function () {
  Buffer.prototype.equal = function equal(that) {
    return bufferEq(this, that);
  };
};

bufferEq.restore = function () {};

module.exports = bufferEq;

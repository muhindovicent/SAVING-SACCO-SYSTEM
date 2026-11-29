import '@testing-library/jest-dom'

const { webcrypto } = require('crypto')

Object.defineProperty(global, 'crypto', {
  configurable: true,
  value: webcrypto,
})

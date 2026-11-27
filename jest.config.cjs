const { createCjsPreset } = require('jest-preset-angular/presets');

/** @type {import('jest').Config} */
module.exports = {
  ...createCjsPreset({ tsconfig: '<rootDir>/tsconfig.spec.json' }),
  setupFilesAfterEnv: ['<rootDir>/test/setup-jest.ts'],
  testMatch: ['<rootDir>/test/**/*.spec.ts'],
  // @crossly/embed is ESM-only; let the preset transpile it like Angular's own .mjs files.
  transformIgnorePatterns: ['node_modules/(?!(@crossly/embed|.*\.mjs$))'],
  moduleNameMapper: {
    '^@crossly/embed$': '<rootDir>/node_modules/@crossly/embed/dist/index.js',
  },
  restoreMocks: true,
};

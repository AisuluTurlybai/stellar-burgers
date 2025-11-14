/**
 * Jest configuration for TypeScript
 * Docs: https://jestjs.io/docs/configuration
 */

import type { JestConfigWithTsJest } from 'ts-jest';

const config: JestConfigWithTsJest = {
  preset: 'ts-jest',
  testEnvironment: 'node',

  // Преобразовываем все ts/tsx файлы через ts-jest
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
      },
    ],
  },

  // Где искать тесты
  roots: ['<rootDir>/src'],

  // Какие расширения файлов поддерживать
  moduleFileExtensions: ['ts', 'js', 'tsx', 'jsx', 'json', 'node'],

  // Показывать покрытие кода (по желанию)
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
};

export default config;

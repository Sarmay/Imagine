/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testRegex: '/modules/__tests__/.*\\.test\\.(ts|tsx)$',
  modulePathIgnorePatterns: ['<rootDir>/lib'],
  moduleFileExtensions: ['ts', 'tsx', 'js'],
}

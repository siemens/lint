/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
const { retrieveDocument, setupSpectral } = require('@jamietanna/spectral-test-harness');
const { getSpecFilePath } = require('./base.js');

const path = 'sorting/';
const rulesetPath = 'test/testdata/sorting/.spectral.yml';

test('API MAY provide projection of sort in response', async () => {
  const specFilePath = getSpecFilePath(path, '700.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  // only the collection without a sort parameter, neither on the operation nor on the Path Item
  expect(results.map(r => [r.code, r.path.join('.')])).toEqual([
    ['Siemens-API-[700]', 'paths./rooms.get']
  ]);
});

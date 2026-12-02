/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
const { retrieveDocument, setupSpectral } = require('@jamietanna/spectral-test-harness');
const { resultsForSeverity, getSpecFilePath, assertOnlyInfos } = require('./base.js');

const path = 'fields/';
const rulesetPath = 'test/testdata/fields/.spectral.yml';

test('API MAY provide projection of fieldset in response', async () => {
  const specFilePath = getSpecFilePath(path, '500.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    const infos = resultsForSeverity(results, 'Information');
    expect(infos).toHaveLength(1);
    expect(infos[0].code).toBe('Siemens-API-[500]');
    assertOnlyInfos(results);
  });
});

test('A fields parameter inherited from the Path Item is considered', async () => {
  const specFilePath = getSpecFilePath(path, '500-path-level.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  expect(results.filter(r => r.code === 'Siemens-API-[500]')).toHaveLength(0);
});

test('Collections in later response representations are considered', async () => {
  const specFilePath = getSpecFilePath(path, '500-multiple-responses.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  expect(results.filter(r => r.code === 'Siemens-API-[500]')).toHaveLength(1);
});

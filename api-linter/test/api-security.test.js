/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
const { retrieveDocument, setupSpectral } = require('@jamietanna/spectral-test-harness');
const { resultsForSeverity, getSpecFilePath, assertOnlyErrors } = require('./base.js');

const path = 'security/';
const rulesetPath = 'test/testdata/security/.spectral.yml';

test('No security problem test 1', async () => {
  global.apiSecurity = 'y';
  const specFilePath = getSpecFilePath(path, 'valid.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    expect(results).toHaveLength(0);
  });
});

test('No security problem test 2', async () => {
  global.apiSecurity = 'n';
  const specFilePath = getSpecFilePath(path, 'invalid.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    expect(results).toHaveLength(0);
  });
});

test('Bearer security schemes satisfy the security rule', async () => {
  global.apiSecurity = 'y';
  const specFilePath = getSpecFilePath(path, 'security-schemes.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  // only the operation that explicitly opts out of security
  expect(results).toHaveLength(1);
  expect(results[0].code).toBe('Siemens-API-Security');
  expect(results[0].path.join('.')).toBe('paths./public.get');
});

test('Has security problem test', async () => {
  global.apiSecurity = 'y';
  const specFilePath = getSpecFilePath(path, 'invalid.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    expect(results).toHaveLength(1);
    const errors = resultsForSeverity(results, 'Error');
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('Siemens-API-Security');
    assertOnlyErrors(results);
  });
});

test('An optional Authorization header does not satisfy the security rule', async () => {
  global.apiSecurity = 'y';
  const specFilePath = getSpecFilePath(path, 'optional-header.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  expect(results.map(r => [r.code, r.path.join('.')])).toEqual([
    ['Siemens-API-Security', 'paths./rooms.get']
  ]);
});

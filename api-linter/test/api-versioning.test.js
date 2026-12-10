/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
const { retrieveDocument, setupSpectral } = require('@jamietanna/spectral-test-harness');
const {
  resultsForSeverity,
  getSpecFilePath,
  assertOnlyErrors,
  assertOnlyWarnings
} = require('./base.js');

const path = 'versioning/';
const rulesetPath = 'test/testdata/versioning/.spectral.yml';

test('Semantic versioning MUST be used to version individual APIs', async () => {
  global.apiVersioning = 'url';
  const specFilePath = getSpecFilePath(path, 'semantic-versioning.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    const errors = resultsForSeverity(results, 'Error');
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('Semantic-Versioning-[2.0.0]');
    //Problem in line:35-40
    assertOnlyErrors(results);
  });
});

test('The Major version number MUST be specified in the URI as a path segment', async () => {
  global.apiVersioning = 'url';
  const specFilePath = getSpecFilePath(path, '200-1.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    const errors = resultsForSeverity(results, 'Error');
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('Siemens-API-[200.1]');
    //Problem in line:13
    assertOnlyErrors(results);
  });
});

test('A request HTTP header e.g., Api-Version MUST be supported to allow client to specify the version.', async () => {
  global.apiVersioning = 'header';
  const specFilePath = getSpecFilePath(path, '200-2.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    const errors = resultsForSeverity(results, 'Error');
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('Siemens-API-[200.2]');
    //Problem in line:29
    assertOnlyErrors(results);
  });
});

test("A header with full semantic version value SHOULD be returned in the response with 'Api-Version: <MAJOR>.<MINOR>.<PATCH>'", async () => {
  global.apiVersioning = 'header';
  const specFilePath = getSpecFilePath(path, '201.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  await spectral.run(document).then(results => {
    const warnings = resultsForSeverity(results, 'Warning');
    expect(warnings).toHaveLength(1);
    expect(warnings[0].code).toBe('Siemens-API-[201]');
    //Problem in line:44
    assertOnlyWarnings(results);
  });
});

test('Every operation MUST support the Api-Version request header, including inherited ones', async () => {
  global.apiVersioning = 'header';
  const specFilePath = getSpecFilePath(path, '200-2-effective-parameters.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  const errors = results.filter(r => r.code === 'Siemens-API-[200.2]');
  expect(errors.map(e => e.path.join('.'))).toEqual(['paths./query.get', 'paths./missing.get']);
});

test('Semantic versioning MUST be used for string versions', async () => {
  global.apiVersioning = 'ignore';
  const specFilePath = getSpecFilePath(path, 'semantic-versioning-string.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  expect(results.map(r => r.code)).toEqual(['Semantic-Versioning-[2.0.0]']);
});

test('Semantic versions MAY contain pre-release and build metadata', async () => {
  global.apiVersioning = 'ignore';
  const specFilePath = getSpecFilePath(path, 'semantic-versioning-valid.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  expect(results).toHaveLength(0);
});

test('The Api-Version response header MUST contain a semantic version', async () => {
  global.apiVersioning = 'header';
  const specFilePath = getSpecFilePath(path, '201-header-values.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  const warnings = results.filter(r => r.code === 'Siemens-API-[201]');
  expect(warnings.map(w => [w.path[1], w.message])).toEqual([
    ['/integer', 'The response header Api-Version MUST be a string with a semantic version.'],
    [
      '/example',
      "The response header api-version MUST contain a semantic version, but '1.2' is not one."
    ]
  ]);
});

test('Rule 201 ignores responses keys inside examples and does not fail on null values', async () => {
  global.apiVersioning = 'header';
  const specFilePath = getSpecFilePath(path, '201-null-in-example.yml');
  const spectral = await setupSpectral(rulesetPath);
  const document = retrieveDocument(specFilePath);
  const results = await spectral.run(document);
  const warnings = results.filter(r => r.code === 'Siemens-API-[201]');
  expect(warnings.map(w => w.path.join('.'))).toEqual(['paths./items.get.responses.200']);
});

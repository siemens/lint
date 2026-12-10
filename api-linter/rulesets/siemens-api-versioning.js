/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
import { effectiveParameters } from './functions/lib/effective-parameters.js';
import { pattern } from '@stoplight/spectral-functions';

const apiVersioning = global.apiVersioning ?? 'ignore';
const hasHeaderParameter = (targetVal, options, context) => {
  const results = [];
  const exist = effectiveParameters(targetVal, context).some(
    param =>
      param.in === 'header' &&
      String(param[options.property]).toLowerCase() === options.value.toLowerCase()
  );
  if (!exist) {
    results.push({
      message:
        'A request header Api-Version MUST be supported to allow client to specify the version.'
    });
  }
  return results;
};

const semanticVersion =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const headerExamples = (header, schema) =>
  [
    header.example,
    schema?.example,
    ...(schema?.enum ?? []),
    ...Object.values(header.examples ?? {}).map(example => example?.value)
  ].filter(value => value !== undefined);

const hasSemanticVersionHeader = (targetVal, options) => {
  if (typeof targetVal['headers'] == 'undefined') {
    return [{ message: 'Response should have headers for Api-Version' }];
  }
  const name = Object.keys(targetVal.headers).find(
    key => key.toLowerCase() === options.property.toLowerCase()
  );
  if (name === undefined) {
    return [
      {
        message:
          "A header with full semantic version value MUST be returned in the response with 'Api-Version: <MAJOR>.<MINOR>.<PATCH>'"
      }
    ];
  }
  const header = targetVal.headers[name] ?? {};
  const schema = header.schema ?? Object.values(header.content ?? {})[0]?.schema;
  if (schema?.type !== 'string') {
    return [{ message: `The response header ${name} MUST be a string with a semantic version.` }];
  }
  const invalidExamples = headerExamples(header, schema).filter(
    value => !semanticVersion.test(String(value))
  );
  if (invalidExamples.length > 0) {
    return [
      {
        message: `The response header ${name} MUST contain a semantic version, but ${invalidExamples.map(value => `'${value}'`).join(', ')} is not one.`
      }
    ];
  }
  return [];
};

var ruleset = {};
switch (apiVersioning) {
  case 'ignore':
    ruleset.rules = {};
    break;
  case 'url':
    ruleset.rules = {
      'Siemens-API-[200.1]': {
        message: 'The Major version number MUST be specified in the URI as a path segment',
        description: 'The Major version number MUST be specified in the URI as a path segment.',
        documentationUrl:
          'https://developer.siemens.com/guidelines/api-guidelines/rest/versioning.html#versioningrule200.1',
        severity: 'error',
        given: ['$.servers..url'],
        then: {
          function: pattern,
          functionOptions: {
            match: /\/(v)?\d+(\/|$)/i,
            notMatch: /\/(v)?\d+\.\d+(\/|$)/i
          }
        }
      }
    };
    break;
  case 'header':
    ruleset.rules = {
      'Siemens-API-[200.2]': {
        message: '{{error}}',
        description:
          'A request HTTP header e.g., Api-Version Should be supported to allow client to specify the version.',
        documentationUrl:
          'https://developer.siemens.com/guidelines/api-guidelines/rest/versioning.html#versioningrule200.2',
        severity: 'error',
        given: ['$.paths[*][get,put,post,delete,options,head,patch,trace]'],
        then: {
          function: hasHeaderParameter,
          functionOptions: {
            property: 'name',
            value: 'Api-Version'
          }
        }
      }
    };
    break;
  default:
    break;
}
if (apiVersioning == 'url' || apiVersioning == 'header') {
  ruleset.rules['Siemens-API-[201]'] = {
    message: '{{error}}',
    description:
      "A header with full semantic version value SHOULD be returned in the response with 'Api-Version: <MAJOR>.<MINOR>.<PATCH>'",
    documentationUrl:
      'https://developer.siemens.com/guidelines/api-guidelines/rest/versioning.html#versioningrule201',
    severity: 'warn',
    given: ['$.paths[*][get,put,post,delete,options,head,patch,trace].responses[?(@.content)]'],
    then: {
      function: hasSemanticVersionHeader,
      functionOptions: {
        property: 'Api-Version'
      }
    }
  };
}
export default ruleset;

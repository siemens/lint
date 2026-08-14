/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
import { effectiveParameters } from './functions/lib/effective-parameters.js';

var apiSecurity = global.apiSecurity;

const isBearerScheme = scheme =>
  (scheme?.type === 'http' && String(scheme.scheme).toLowerCase() === 'bearer') ||
  scheme?.type === 'oauth2' ||
  scheme?.type === 'openIdConnect';

const requiresBearerToken = (operation, options, context) => {
  const document = context.documentInventory.resolved;
  const securitySchemes = document?.components?.securitySchemes ?? {};
  const requirements = operation.security ?? document?.security ?? [];
  const usesBearerScheme = requirements.some(requirement =>
    Object.keys(requirement ?? {}).some(name => isBearerScheme(securitySchemes[name]))
  );
  const hasAuthorizationHeader = effectiveParameters(operation, context).some(
    param =>
      param.in === 'header' &&
      String(param.name).toLowerCase() === 'authorization' &&
      param.required === true
  );
  if (!usesBearerScheme && !hasAuthorizationHeader) {
    return [
      {
        message:
          'A bearer token MUST be required via a security scheme (http bearer, oauth2 or openIdConnect) or a request header Authorization.'
      }
    ];
  }
  return [];
};

var ruleset = {};
if (typeof apiSecurity == 'undefined') {
  apiSecurity = 'n';
}
switch (apiSecurity.toLowerCase()) {
  case 'y':
  case 't':
  case 'true':
  case 'yes':
    ruleset.rules = {
      'Siemens-API-Security': {
        message: '{{error}}',
        description:
          'When calling a secured REST API, the request header Authorization with the value Bearer <your JWT> MUST be present.',
        documentationUrl:
          'https://developer.siemens.com/guidelines/api-guidelines/rest/security.html',
        severity: 'error',
        given: ['$.paths[*][get,put,post,delete,options,head,patch,trace]'],
        then: {
          function: requiresBearerToken
        }
      }
    };
    break;
  case 'ignore':
  case 'n':
  case 'no':
  case 'f':
  case 'false':
  default:
    ruleset.rules = {};
    break;
}
export default ruleset;

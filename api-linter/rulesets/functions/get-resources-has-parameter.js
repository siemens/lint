/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
import { effectiveParameters } from './lib/effective-parameters.js';
import { JSONPath } from 'jsonpath-plus';

const query = (json, path) => JSONPath({ path, json }) ?? [];

const isCollectionResponse = operation =>
  query(operation, '$.responses.*..data').some(data => data?.type == 'array');

export default (targetValue, options, context) => {
  if (isCollectionResponse(targetValue)) {
    const parameters = effectiveParameters(targetValue, context);
    if (!parameters.some(r => r.in === 'query' && r.name === options)) {
      return [{ message: 'API MAY provide projection of ' + options + ' in response' }];
    }
  }
};

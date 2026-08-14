/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
import { effectiveParameters } from './lib/effective-parameters.js';

export default (targetValue, options, context) => {
  if (targetValue == null) return;
  const queryParameters = effectiveParameters(targetValue, context).filter(r => r.in === 'query');
  var checkField = options.nameCheck != null;
  var queryParameterCount = queryParameters.length;
  var hasFilter = queryParameters.some(r => r.name === 'filter');
  if (
    ((queryParameterCount > options.max && !hasFilter) ||
      (hasFilter && queryParameterCount - 1 > options.max)) &&
    !checkField
  ) {
    return [
      {
        message:
          'API MAY not support more than ' +
          options.max +
          ' parameters at once for selecting resources. ' +
          '(Linter is unable to determine whether the parameter belongs to the filtering condition or not.) '
      }
    ];
  }
  if (queryParameterCount > options.max && checkField && !hasFilter) {
    return [
      {
        message:
          "The query parameter 'filter' SHOULD be used to filter or query data. " +
          '(Linter is unable to determine whether the parameters used for filtering or not.) '
      }
    ];
  }
};

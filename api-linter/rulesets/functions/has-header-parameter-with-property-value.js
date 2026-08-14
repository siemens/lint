/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
import { effectiveParameters } from './lib/effective-parameters.js';

export default (targetVal, options, context) => {
  if (typeof targetVal !== 'object' || targetVal == null) return;
  const results = [];
  const parameters = effectiveParameters(targetVal, context);
  if (parameters.length === 0) {
    results.push({ message: 'No parameters provided.' });
    return results;
  }

  const hasHeader = parameters.some(
    param =>
      param.in === 'header' &&
      options.some(
        ops => String(param[ops.property]).toLowerCase() === String(ops.value).toLowerCase()
      )
  );

  if (!hasHeader) {
    results.push({
      message: `Missing header parameter, expected one of: ${options.map(o => o.value).join(', ')}`
    });
  }
  return results;
};

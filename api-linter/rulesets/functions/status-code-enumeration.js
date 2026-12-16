/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';

/**
 * Enumeration for HTTP status code values that normalizes the target value and the
 * allowed values to strings. Spectral's built-in enumeration compares strictly with
 * Array.prototype.includes, so an integer status (per the error response model) would
 * never match a string list. Accepting both 400 and '400' keeps the rule
 * type-tolerant instead of flagging conformant examples.
 */
export default (targetValue, options) => {
  if (targetValue === undefined) {
    return;
  }
  const values = (options && options.values) || [];
  if (!values.map(String).includes(String(targetValue))) {
    return [
      { message: `${targetValue} is not in the list of allowed values: ${values.join(', ')}` }
    ];
  }
  return;
};

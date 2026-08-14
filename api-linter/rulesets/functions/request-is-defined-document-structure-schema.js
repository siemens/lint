/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import { schemaVariants } from './lib/composed-schema.js';

const assertObjectSchema = schema => {
  var exist = false;
  for (var key in schema.properties) {
    if (key === 'data') {
      exist = true;
      break;
    }
  }
  if (!exist && !schema.$ref) {
    throw 'A request document SHOULD contain at least data property';
  }
};

export default targetValue => {
  if (typeof targetValue !== 'object' || targetValue == null) return;
  try {
    schemaVariants(targetValue).forEach(assertObjectSchema);
  } catch (ex) {
    return [
      {
        message: ex
      }
    ];
  }
};

/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import { schemaVariants } from './lib/composed-schema.js';

const assertObjectSchema = schema => {
  var doc_structure = ['data', 'errors', 'meta', 'links'];
  var exist = false;
  for (var key in schema.properties) {
    if (doc_structure.includes(key)) {
      exist = true;
      break;
    }
  }
  if (!exist && !schema.$ref) {
    throw 'A response document SHOULD contain at least one of the following top-level members:data,errors,meta,links.';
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

/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import { schemaVariants } from './lib/composed-schema.js';

const assertObjectSchema = schema => {
  if (schema.type !== 'object' && !schema.$ref) {
    throw 'Schema type is not `object`';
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

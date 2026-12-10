/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import { JSONPath } from 'jsonpath-plus';

const checkSelf = link => {
  if (link['self'] == null) {
    throw 'self property not found in links object';
  }
};

const assertLinkSchema = schema => {
  const matches = JSONPath({ path: '$..*..links.properties', json: schema, resultType: 'all' });

  for (const { path, value } of matches) {
    // Relationships and error objects (rule 305) do not hold resource links,
    // so the self requirement of rule 800.4 does not apply to them.
    if (JSONPath.toPathArray(path).some(p => p === 'relationships' || p === 'errors')) {
      continue;
    }
    checkSelf(value);
  }
};

export default targetValue => {
  if (typeof targetValue !== 'object' || targetValue == null) return;
  try {
    assertLinkSchema(targetValue);
  } catch (ex) {
    return [
      {
        message: ex
      }
    ];
  }
};

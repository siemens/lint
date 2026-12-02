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
    if (JSONPath.toPathArray(path).some(p => p === 'relationships')) {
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

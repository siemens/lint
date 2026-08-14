/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import jp from 'jsonpath';

const checkSelf = link => {
  if (link['self'] == null) {
    throw 'self property not found in links object';
  }
};

const assertLinkSchema = schema => {
  const paths = jp.paths(schema, '$..*..links.properties');

  for (const path of paths) {
    if (path.some(p => p === 'relationships')) {
      continue;
    }
    const link = jp.value(schema, jp.stringify(path));
    checkSelf(link);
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

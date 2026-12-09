/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import { JSONPath } from 'jsonpath-plus';

// The error object's `links` members defined by Error Reporting rule 305.
// They are documentation URIs about the error occurrence and its type, not
// fetchable resource links, so the `self` requirement of Common Operations
// rule 800.4 does not apply to them.
const ERROR_LINK_MEMBERS = new Set(['about', 'type']);

const isErrorReportingLinks = properties => {
  const members = Object.keys(properties);
  return members.length > 0 && members.every(member => ERROR_LINK_MEMBERS.has(member));
};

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
    if (isErrorReportingLinks(value)) {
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

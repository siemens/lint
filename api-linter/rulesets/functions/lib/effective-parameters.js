/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';

const parameterKey = param =>
  param.in === 'header'
    ? `header:${String(param.name).toLowerCase()}`
    : `${param.in}:${param.name}`;

const getPathItem = context => {
  const [root, pathKey] = context?.path ?? [];
  if (root !== 'paths' || pathKey === undefined) return undefined;
  return context.documentInventory?.resolved?.paths?.[pathKey];
};

/**
 * Returns the parameters effectively applying to an operation: the parameters of its
 * Path Item, overridden by the operation's own parameters with the same name and location.
 */
export const effectiveParameters = (operation, context) => {
  const pathItem = getPathItem(context);
  const parameters = new Map();
  for (const param of [...(pathItem?.parameters ?? []), ...(operation?.parameters ?? [])]) {
    if (typeof param === 'object' && param !== null) {
      parameters.set(parameterKey(param), param);
    }
  }
  return [...parameters.values()];
};

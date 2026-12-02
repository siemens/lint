/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';
import { JSONPath } from 'jsonpath-plus';

const query = (json, path) => JSONPath({ path, json }) ?? [];

const checkIsTypeOfOption = (schema, options) => {
  const props = query(schema, '$..*..data');
  if (!Array.isArray(props) || props.length === 0) {
    return false;
  }

  if (
    options === 'individual' &&
    ((props[0] != null && props[0].type === 'object') ||
      (props[0].allOf != null && props[0].allOf[0].type === 'object'))
  ) {
    return true;
  }
  if (options === 'collection' && props[0].type === 'array') {
    return true;
  }
  return false;
};

const checkOption = (object, options) => {
  var schemas = query(object, '$..content..schema');
  var isTypeOfOption = false;
  if (Array.isArray(schemas) && schemas.length > 0) {
    schemas
      .filter(schema => typeof schema === 'object' && schema !== null)
      .forEach(schema => {
        isTypeOfOption = isTypeOfOption || checkIsTypeOfOption(schema, options);
      });
    return isTypeOfOption;
  }
  return true;
};

export default (targetValue, options) => {
  if (typeof targetValue !== 'object' || targetValue == null) return;
  const results = [];
  if (options == 'individual' && checkOption(targetValue, options)) {
    if (typeof targetValue['200'] == 'undefined') {
      results.push({
        message: 'A Successful fetch of individual resources MUST return the status code 200'
      });
    }
  } else if (options == 'collection' && checkOption(targetValue, options)) {
    var exist = false;
    for (var key in targetValue) {
      if (key.match('^2\\d\\d$')) {
        exist = true;
      }
    }
    if (!exist) {
      results.push({
        message: 'A successful fetch of resource collection request MUST return a 2xx status code'
      });
    }
  }
  return results;
};

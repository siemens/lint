/**
 * Copyright Siemens 2026.
 * SPDX-License-Identifier: MIT
 */
'use strict';

const isSchema = schema => typeof schema === 'object' && schema !== null;

const combine = (schema, other) => ({
  ...other,
  ...schema,
  type: schema.type ?? other.type,
  properties: { ...other.properties, ...schema.properties },
  required: [...new Set([...(schema.required ?? []), ...(other.required ?? [])])]
});

/**
 * Returns the variants a value of the given schema can take: allOf fragments are merged
 * into their parent schema and every oneOf/anyOf alternative is combined with it.
 */
export const schemaVariants = schema => {
  const { allOf, oneOf, anyOf, ...base } = schema;
  let variants = [base];

  for (const fragment of (allOf ?? []).filter(isSchema)) {
    const fragmentVariants = schemaVariants(fragment);
    variants = variants.flatMap(variant => fragmentVariants.map(f => combine(variant, f)));
  }

  const alternatives = [...(oneOf ?? []), ...(anyOf ?? [])].filter(isSchema);
  if (alternatives.length > 0) {
    const alternativeVariants = alternatives.flatMap(schemaVariants);
    variants = variants.flatMap(variant => alternativeVariants.map(a => combine(variant, a)));
  }

  return variants;
};

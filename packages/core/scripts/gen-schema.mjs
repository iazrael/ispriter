/**
 * Regenerate docs/config.schema.json after building the core package:
 * node packages/core/scripts/gen-schema.mjs > docs/config.schema.json
 */
import { SpriterConfigSchema } from '../dist/index.js';
import { z } from 'zod';

const { $schema, ...schema } = z.toJSONSchema(SpriterConfigSchema, {
  target: 'draft-7',
  io: 'input',
  // Keep editor typo checks without treating defaulted inputs as required.
  override({ zodSchema, jsonSchema }) {
    if (zodSchema instanceof z.ZodObject) jsonSchema.additionalProperties = false;
  },
});
console.log(JSON.stringify({
  $ref: '#/definitions/iSpriter Config',
  definitions: { 'iSpriter Config': schema },
}, null, 2));

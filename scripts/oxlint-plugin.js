// @ts-check
/**
 * The repo's own lint rules, in oxlint's plugin format, which `bun lint` runs.
 * It has no `no-restricted-syntax` and no built-in enum rule, so the enum ban is
 * enforced here.
 *
 * JavaScript because oxlint loaded plugins by spawning Node, where a `.ts` file
 * fails below 22.18. `bun lint` loads this in Bun and needs no Node. The types are
 * JSDoc, which `@ts-check` checks.
 *
 * @typedef {{ readonly type: string, readonly name?: string }} AstNode
 * @typedef {{ report(descriptor: { node: AstNode, message: string }): void }} RuleContext
 * @typedef {{ readonly create: (context: RuleContext) => Record<string, (node: AstNode) => void> }} RuleModule
 */

const NO_ENUM_MESSAGE =
  'enum is banned in this repo. An enum is the one TypeScript construct that ' +
  'cannot be erased - it emits a runtime object with reverse mappings. Use a frozen ' +
  'object plus an indexed-access union instead:\n' +
  '  export const Status = Object.freeze({ OK: 200 } as const);\n' +
  '  export type Status = (typeof Status)[keyof typeof Status];';

/**
 * Covers `enum`, `const enum` and `declare enum` - all parse to TSEnumDeclaration.
 * @type {RuleModule}
 */
const noEnum = {
  create: (context) => ({
    TSEnumDeclaration: (node) => {
      context.report({ node, message: NO_ENUM_MESSAGE });
    },
  }),
};

const NO_BRAND_PREFIX_MESSAGE =
  'Do not prefix identifiers with "Dunx". The framework brand belongs in the ' +
  'package name, not in every symbol a user reads. Use the "App" prefix instead ' +
  '- AppFactory, AppError, Application.';

/** @type {RuleModule} */
const noBrandPrefix = {
  create: (context) => ({
    Identifier: (node) => {
      if (node.name?.startsWith('Dunx') !== true) return;
      context.report({ node, message: NO_BRAND_PREFIX_MESSAGE });
    },
  }),
};

export default {
  meta: { name: 'dunx' },
  rules: { 'no-brand-prefix': noBrandPrefix, 'no-enum': noEnum },
};

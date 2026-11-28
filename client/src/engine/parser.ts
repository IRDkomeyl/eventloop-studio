import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import type { SimulationError } from './types';

export type ParsedProgram = acorn.Program;

export type ParseResult =
  | { ok: true; ast: ParsedProgram }
  | { ok: false; error: SimulationError };

const FORBIDDEN_IDENTIFIERS = new Set(['eval', 'Function']);
const RESERVED_PREFIX = '__$el_';

function findForbiddenPatternId(pattern: acorn.Pattern): acorn.Identifier | null {
  switch (pattern.type) {
    case 'Identifier':
      return FORBIDDEN_IDENTIFIERS.has(pattern.name) ? pattern : null;
    case 'AssignmentPattern':
      return findForbiddenPatternId(pattern.left);
    case 'RestElement':
      return findForbiddenPatternId(pattern.argument);
    case 'ArrayPattern':
      for (const el of pattern.elements) {
        if (el) {
          const found = findForbiddenPatternId(el);
          if (found) return found;
        }
      }
      return null;
    case 'ObjectPattern':
      for (const prop of pattern.properties) {
        const found =
          prop.type === 'RestElement'
            ? findForbiddenPatternId(prop.argument)
            : findForbiddenPatternId(prop.value);
        if (found) return found;
      }
      return null;
    default:
      return null;
  }
}

function isPropertyKeyOrLabel(
  node: acorn.Identifier,
  ancestors: acorn.Node[]
): boolean {
  const parent = ancestors[ancestors.length - 2] as acorn.AnyNode | undefined;
  if (!parent) return false;

  if (
    parent.type === 'MemberExpression' &&
    parent.property === node &&
    !parent.computed
  ) {
    return true;
  }
  if (
    parent.type === 'Property' &&
    parent.key === node &&
    !parent.computed &&
    !parent.shorthand
  ) {
    return true;
  }
  if (
    (parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') &&
    parent.key === node &&
    !parent.computed
  ) {
    return true;
  }
  if (
    (parent.type === 'LabeledStatement' ||
      parent.type === 'BreakStatement' ||
      parent.type === 'ContinueStatement') &&
    parent.label === node
  ) {
    return true;
  }
  return false;
}

function getStaticMemberName(node: acorn.MemberExpression): string | null {
  if (!node.computed && node.property.type === 'Identifier') {
    return node.property.name;
  }
  if (
    node.computed &&
    node.property.type === 'Literal' &&
    typeof node.property.value === 'string'
  ) {
    return node.property.value;
  }
  if (
    node.computed &&
    node.property.type === 'TemplateLiteral' &&
    node.property.expressions.length === 0 &&
    node.property.quasis.length === 1
  ) {
    return node.property.quasis[0].value.cooked ?? node.property.quasis[0].value.raw;
  }
  return null;
}

export function parseAndValidateCode(code: string): ParseResult {
  if (!code || code.trim().length === 0) {
    return {
      ok: false,
      error: {
        type: 'syntax',
        message: 'Editor is empty. Write some JavaScript to simulate.',
        line: 1,
        column: 1,
      },
    };
  }

  let ast: acorn.Program;
  try {
    ast = acorn.parse(code, {
      ecmaVersion: 2022,
      sourceType: 'script',
      locations: true,
      ranges: true,
    });
  } catch (err) {
    const syntaxErr = err as { message?: string; loc?: { line: number; column: number } };
    return {
      ok: false,
      error: {
        type: 'syntax',
        message: syntaxErr.message ?? 'Syntax error while parsing JavaScript.',
        line: syntaxErr.loc?.line ?? 1,
        column: (syntaxErr.loc?.column ?? 0) + 1,
      },
    };
  }

  let securityViolation: SimulationError | null = null;

  walk.full(ast, (node) => {
    if (securityViolation) return;
    if (node.type === 'Identifier') {
      const idNode = node as acorn.Identifier;
      if (idNode.name.startsWith(RESERVED_PREFIX)) {
        securityViolation = {
          type: 'security',
          message: `Reserved runtime prefix "${RESERVED_PREFIX}" is not permitted in user code.`,
          line: idNode.loc?.start.line,
          column: idNode.loc ? idNode.loc.start.column + 1 : undefined,
        };
      }
    }
  });

  if (securityViolation) {
    return { ok: false, error: securityViolation };
  }

  walk.ancestor(ast, {
    VariableDeclarator(node) {
      if (securityViolation) return;
      const bad = findForbiddenPatternId(node.id);
      if (bad) {
        securityViolation = {
          type: 'security',
          message: `Shadowing or binding "${bad.name}" is disabled in the sandbox.`,
          line: bad.loc?.start.line,
          column: bad.loc ? bad.loc.start.column + 1 : undefined,
        };
      }
    },
    ArrowFunctionExpression(node) {
      if (securityViolation) return;
      for (const param of node.params) {
        const bad = findForbiddenPatternId(param);
        if (bad) {
          securityViolation = {
            type: 'security',
            message: `Shadowing or binding "${bad.name}" is disabled in the sandbox.`,
            line: bad.loc?.start.line,
            column: bad.loc ? bad.loc.start.column + 1 : undefined,
          };
          return;
        }
      }
    },
    CatchClause(node) {
      if (securityViolation || !node.param) return;
      const bad = findForbiddenPatternId(node.param);
      if (bad) {
        securityViolation = {
          type: 'security',
          message: `Shadowing or binding "${bad.name}" is disabled in the sandbox.`,
          line: bad.loc?.start.line,
          column: bad.loc ? bad.loc.start.column + 1 : undefined,
        };
      }
    },
    Identifier(node, _state, ancestors) {
      if (securityViolation) return;
      const idNode = node as acorn.Identifier;

      if (
        FORBIDDEN_IDENTIFIERS.has(idNode.name) &&
        !isPropertyKeyOrLabel(idNode, ancestors)
      ) {
        securityViolation = {
          type: 'security',
          message: `Access to "${idNode.name}" is disabled in the sandbox.`,
          line: idNode.loc?.start.line,
          column: idNode.loc ? idNode.loc.start.column + 1 : undefined,
        };
      }
    },
    WithStatement(node) {
      if (securityViolation) return;
      securityViolation = {
        type: 'security',
        message: 'The "with" statement is disallowed in strict sandbox mode.',
        line: node.loc?.start.line,
        column: node.loc ? node.loc.start.column + 1 : undefined,
      };
    },
    ImportExpression(node) {
      if (securityViolation) return;
      securityViolation = {
        type: 'security',
        message: 'Dynamic import() expressions are blocked inside the sandbox.',
        line: node.loc?.start.line,
        column: node.loc ? node.loc.start.column + 1 : undefined,
      };
    },
    FunctionDeclaration(node) {
      if (securityViolation) return;
      if (node.id && FORBIDDEN_IDENTIFIERS.has(node.id.name)) {
        securityViolation = {
          type: 'security',
          message: `Shadowing or binding "${node.id.name}" is disabled in the sandbox.`,
          line: node.id.loc?.start.line,
          column: node.id.loc ? node.id.loc.start.column + 1 : undefined,
        };
        return;
      }
      for (const param of node.params) {
        const bad = findForbiddenPatternId(param);
        if (bad) {
          securityViolation = {
            type: 'security',
            message: `Shadowing or binding "${bad.name}" is disabled in the sandbox.`,
            line: bad.loc?.start.line,
            column: bad.loc ? bad.loc.start.column + 1 : undefined,
          };
          return;
        }
      }
      if (node.async && node.generator) {
        securityViolation = {
          type: 'syntax',
          message: 'Async generator functions (async function*) are not supported in the simulator.',
          line: node.loc?.start.line,
          column: node.loc ? node.loc.start.column + 1 : undefined,
        };
      }
    },
    FunctionExpression(node) {
      if (securityViolation) return;
      if (node.id && FORBIDDEN_IDENTIFIERS.has(node.id.name)) {
        securityViolation = {
          type: 'security',
          message: `Shadowing or binding "${node.id.name}" is disabled in the sandbox.`,
          line: node.id.loc?.start.line,
          column: node.id.loc ? node.id.loc.start.column + 1 : undefined,
        };
        return;
      }
      for (const param of node.params) {
        const bad = findForbiddenPatternId(param);
        if (bad) {
          securityViolation = {
            type: 'security',
            message: `Shadowing or binding "${bad.name}" is disabled in the sandbox.`,
            line: bad.loc?.start.line,
            column: bad.loc ? bad.loc.start.column + 1 : undefined,
          };
          return;
        }
      }
      if (node.async && node.generator) {
        securityViolation = {
          type: 'syntax',
          message: 'Async generator functions (async function*) are not supported in the simulator.',
          line: node.loc?.start.line,
          column: node.loc ? node.loc.start.column + 1 : undefined,
        };
      }
    },
    MemberExpression(node, _state, ancestors) {
      if (securityViolation) return;
      const member = node as acorn.MemberExpression;
      const propName = getStaticMemberName(member);
      if (propName !== 'constructor') return;

      const parent = ancestors[ancestors.length - 2] as acorn.AnyNode | undefined;
      const isChainedConstructor =
        member.object.type === 'MemberExpression' &&
        getStaticMemberName(member.object) === 'constructor';
      const isFunctionObject =
        member.object.type === 'FunctionExpression' ||
        member.object.type === 'ArrowFunctionExpression';
      const isInvokedDirectly =
        (parent?.type === 'CallExpression' || parent?.type === 'NewExpression') &&
        parent.callee === member;

      if (isChainedConstructor || isFunctionObject || isInvokedDirectly) {
        securityViolation = {
          type: 'security',
          message: 'Dynamic constructor code-generation escapes are disabled in the sandbox.',
          line: member.loc?.start.line,
          column: member.loc ? member.loc.start.column + 1 : undefined,
        };
      }
    },
  });

  if (securityViolation) {
    return { ok: false, error: securityViolation };
  }

  return { ok: true, ast };
}

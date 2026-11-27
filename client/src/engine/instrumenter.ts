import { generate } from 'astring';
import type * as acorn from 'acorn';

type AstNode = acorn.AnyNode & {
  loc?: acorn.SourceLocation | null;
};

let tempVarCounter = 0;
function nextTempId(prefix: string): string {
  return `__$el_${prefix}_${tempVarCounter++}`;
}

function makeId(name: string): acorn.Identifier {
  return {
    type: 'Identifier',
    name,
    start: 0,
    end: 0,
  };
}

function makeLiteral(value: string | number | boolean): acorn.Literal {
  return {
    type: 'Literal',
    value,
    raw: JSON.stringify(value),
    start: 0,
    end: 0,
  };
}

function makeCall(calleeName: string, args: acorn.Expression[]): acorn.CallExpression {
  return {
    type: 'CallExpression',
    callee: makeId(calleeName),
    arguments: args,
    optional: false,
    start: 0,
    end: 0,
  };
}

function makeExprStmt(expression: acorn.Expression): acorn.ExpressionStatement {
  return {
    type: 'ExpressionStatement',
    expression,
    start: 0,
    end: 0,
  };
}

function makeBlock(body: acorn.Statement[]): acorn.BlockStatement {
  return {
    type: 'BlockStatement',
    body,
    start: 0,
    end: 0,
  };
}

function makeTraceStmt(line: number): acorn.ExpressionStatement {
  return makeExprStmt(makeCall('__$el_trace', [makeLiteral(line)]));
}

function makeGuardStmt(line: number): acorn.ExpressionStatement {
  return makeExprStmt(makeCall('__$el_guard', [makeLiteral(line)]));
}

function makeCatchAbortCheck(): acorn.IfStatement {
  return {
    type: 'IfStatement',
    test: makeCall('__$el_isAborted', []),
    consequent: {
      type: 'ThrowStatement',
      argument: makeCall('__$el_getAbortError', []),
      start: 0,
      end: 0,
    },
    alternate: null,
    start: 0,
    end: 0,
  };
}

function getLine(node: AstNode | null | undefined, fallback = 1): number {
  return node?.loc?.start.line ?? fallback;
}

function inferCalleeHint(callee: acorn.Expression | acorn.Super): string | undefined {
  if (callee.type === 'Identifier') {
    if (callee.name === 'setTimeout') return 'setTimeout cb';
    if (callee.name === 'queueMicrotask') return 'queueMicrotask cb';
    if (callee.name === 'Promise') return 'Promise executor';
    return undefined;
  }
  if (callee.type === 'MemberExpression' && callee.property.type === 'Identifier') {
    const prop = callee.property.name;
    if (prop === 'then') return '.then cb';
    if (prop === 'catch') return '.catch cb';
    if (prop === 'finally') return '.finally cb';
  }
  return undefined;
}

function wrapInBlock(stmt: acorn.Statement, insideAsync: boolean): acorn.BlockStatement {
  if (stmt.type === 'BlockStatement') {
    return transformBlockStatement(stmt, insideAsync);
  }
  const transformed = transformStatement(stmt, insideAsync);
  const line = getLine(stmt);
  const body: acorn.Statement[] =
    transformed.type === 'EmptyStatement'
      ? []
      : [makeTraceStmt(line), transformed];
  return makeBlock(body);
}

function transformStatementList(
  statements: acorn.Statement[],
  insideAsync: boolean
): acorn.Statement[] {
  const result: acorn.Statement[] = [];

  for (const stmt of statements) {
    if (stmt.type === 'EmptyStatement') {
      continue;
    }

    if (stmt.type === 'FunctionDeclaration') {
      // Keep hoisted FunctionDeclaration without pre-declaration trace line
      result.push(transformFunctionDeclaration(stmt));
      continue;
    }

    const line = getLine(stmt);
    result.push(makeTraceStmt(line));
    result.push(transformStatement(stmt, insideAsync));
  }

  return result;
}

function transformBlockStatement(
  block: acorn.BlockStatement,
  insideAsync: boolean
): acorn.BlockStatement {
  return {
    ...block,
    body: transformStatementList(block.body, insideAsync),
  };
}

function buildSyncFunctionBody(
  fnName: string,
  line: number,
  transformedBlock: acorn.BlockStatement
): acorn.BlockStatement {
  return makeBlock([
    makeExprStmt(
      makeCall('__$el_enterFrame', [
        makeLiteral(fnName),
        makeLiteral(line),
        makeLiteral('function'),
      ])
    ),
    {
      type: 'TryStatement',
      block: transformedBlock,
      handler: null,
      finalizer: makeBlock([
        makeExprStmt(makeCall('__$el_exitFrame', [])),
      ]),
      start: 0,
      end: 0,
    },
  ]);
}

function buildAsyncWrapperReturn(
  fnName: string,
  line: number,
  params: acorn.Pattern[],
  transformedBody: acorn.BlockStatement,
  argsExpr: acorn.Expression
): acorn.ReturnStatement {
  const generatorFn: acorn.FunctionExpression = {
    type: 'FunctionExpression',
    id: null,
    expression: false,
    generator: true,
    async: false,
    params,
    body: transformedBody,
    start: 0,
    end: 0,
  };

  return {
    type: 'ReturnStatement',
    argument: makeCall('__$el_runAsync', [
      makeLiteral(fnName),
      makeLiteral(line),
      { type: 'ThisExpression', start: 0, end: 0 },
      argsExpr,
      generatorFn,
    ]),
    start: 0,
    end: 0,
  };
}

function shouldWrapParamExpr(expr: acorn.Expression): boolean {
  return expr.type !== 'Literal' && expr.type !== 'Identifier';
}

function wrapEvalParam(expr: acorn.Expression): acorn.CallExpression {
  const thunk: acorn.ArrowFunctionExpression = {
    type: 'ArrowFunctionExpression',
    id: null,
    expression: true,
    generator: false,
    async: false,
    params: [],
    body: expr,
    start: 0,
    end: 0,
  };
  return makeCall('__$el_evalParam', [thunk]);
}

function transformParams(
  params: acorn.Pattern[],
  insideAsync: boolean
): acorn.Pattern[] {
  return params.map((p) => transformPattern(p, insideAsync, true));
}

function transformFunctionDeclaration(
  node: acorn.FunctionDeclaration
): acorn.FunctionDeclaration {
  const fnName = node.id?.name ?? 'anonymous';
  const line = getLine(node);

  if (node.async) {
    const transformedBody = transformBlockStatement(node.body, true);
    const transformedParams = transformParams(node.params, true);
    return {
      ...node,
      async: false,
      generator: false,
      params: [],
      body: makeBlock([
        buildAsyncWrapperReturn(
          fnName,
          line,
          transformedParams,
          transformedBody,
          makeId('arguments')
        ),
      ]),
    };
  }

  const transformedBody = transformBlockStatement(node.body, false);
  return {
    ...node,
    params: transformParams(node.params, false),
    body: buildSyncFunctionBody(fnName, line, transformedBody),
  };
}

function transformFunctionExpression(
  node: acorn.FunctionExpression,
  hintName?: string
): acorn.FunctionExpression {
  const fnName = node.id?.name ?? hintName ?? 'anonymous';
  const line = getLine(node);

  if (node.async) {
    const transformedBody = transformBlockStatement(node.body, true);
    const transformedParams = transformParams(node.params, true);
    return {
      ...node,
      async: false,
      generator: false,
      params: [],
      body: makeBlock([
        buildAsyncWrapperReturn(
          fnName,
          line,
          transformedParams,
          transformedBody,
          makeId('arguments')
        ),
      ]),
    };
  }

  const transformedBody = transformBlockStatement(node.body, false);
  return {
    ...node,
    params: transformParams(node.params, false),
    body: buildSyncFunctionBody(fnName, line, transformedBody),
  };
}

function transformArrowFunctionExpression(
  node: acorn.ArrowFunctionExpression,
  hintName?: string
): acorn.ArrowFunctionExpression {
  const fnName = hintName ?? 'arrow fn';
  const line = getLine(node);

  let blockBody: acorn.BlockStatement;
  if (node.expression) {
    const expr = node.body as acorn.Expression;
    const exprLine = getLine(expr, line);
    // Transform expression manually so return gets a trace line
    const transformedReturn = transformExpression(expr, node.async);
    blockBody = makeBlock([
      makeTraceStmt(exprLine),
      {
        type: 'ReturnStatement',
        argument: transformedReturn,
        start: 0,
        end: 0,
      },
    ]);
  } else {
    blockBody = transformBlockStatement(node.body as acorn.BlockStatement, node.async);
  }

  if (node.async) {
    const transformedParams = transformParams(node.params, true);
    const restArgsParam: acorn.RestElement = {
      type: 'RestElement',
      argument: makeId('__$el_args'),
      start: 0,
      end: 0,
    };
    const returnStmt = buildAsyncWrapperReturn(
      fnName,
      line,
      transformedParams,
      blockBody,
      makeId('__$el_args')
    );

    return {
      ...node,
      async: false,
      expression: false,
      params: [restArgsParam],
      body: makeBlock([returnStmt]),
    };
  }

  return {
    ...node,
    expression: false,
    params: transformParams(node.params, false),
    body: buildSyncFunctionBody(fnName, line, blockBody),
  };
}

function transformLoopBody(
  bodyStmt: acorn.Statement,
  loopLine: number,
  insideAsync: boolean
): acorn.BlockStatement {
  const block = wrapInBlock(bodyStmt, insideAsync);
  return {
    ...block,
    body: [makeGuardStmt(loopLine), ...block.body],
  };
}

function transformStatement(
  stmt: acorn.Statement,
  insideAsync: boolean
): acorn.Statement {
  switch (stmt.type) {
    case 'BlockStatement':
      return transformBlockStatement(stmt, insideAsync);

    case 'ExpressionStatement':
      return {
        ...stmt,
        expression: transformExpression(stmt.expression, insideAsync),
      };

    case 'VariableDeclaration':
      return {
        ...stmt,
        declarations: stmt.declarations.map((decl) => ({
          ...decl,
          id: transformPattern(decl.id, insideAsync),
          init: decl.init
            ? transformExpression(
                decl.init,
                insideAsync,
                decl.id.type === 'Identifier' ? decl.id.name : undefined
              )
            : null,
        })),
      };

    case 'ReturnStatement':
      return {
        ...stmt,
        argument: stmt.argument
          ? transformExpression(stmt.argument, insideAsync)
          : null,
      };

    case 'ThrowStatement':
      return {
        ...stmt,
        argument: transformExpression(stmt.argument, insideAsync),
      };

    case 'IfStatement':
      return {
        ...stmt,
        test: transformExpression(stmt.test, insideAsync),
        consequent: wrapInBlock(stmt.consequent, insideAsync),
        alternate: stmt.alternate
          ? stmt.alternate.type === 'IfStatement'
            ? transformStatement(stmt.alternate, insideAsync)
            : wrapInBlock(stmt.alternate, insideAsync)
          : null,
      };

    case 'WhileStatement':
      return {
        ...stmt,
        test: transformExpression(stmt.test, insideAsync),
        body: transformLoopBody(stmt.body, getLine(stmt), insideAsync),
      };

    case 'DoWhileStatement':
      return {
        ...stmt,
        test: transformExpression(stmt.test, insideAsync),
        body: transformLoopBody(stmt.body, getLine(stmt), insideAsync),
      };

    case 'ForStatement':
      return {
        ...stmt,
        init: stmt.init
          ? stmt.init.type === 'VariableDeclaration'
            ? (transformStatement(stmt.init, insideAsync) as acorn.VariableDeclaration)
            : transformExpression(stmt.init, insideAsync)
          : null,
        test: stmt.test ? transformExpression(stmt.test, insideAsync) : null,
        update: stmt.update ? transformExpression(stmt.update, insideAsync) : null,
        body: transformLoopBody(stmt.body, getLine(stmt), insideAsync),
      };

    case 'ForInStatement':
      return {
        ...stmt,
        left:
          stmt.left.type === 'VariableDeclaration'
            ? (transformStatement(stmt.left, insideAsync) as acorn.VariableDeclaration)
            : transformPattern(stmt.left, insideAsync),
        right: transformExpression(stmt.right, insideAsync),
        body: transformLoopBody(stmt.body, getLine(stmt), insideAsync),
      };

    case 'ForOfStatement': {
      if (stmt.await && insideAsync) {
        const loopLine = getLine(stmt);
        const itId = nextTempId('it');
        const stepId = nextTempId('step');
        const iterDecl: acorn.VariableDeclaration = {
          type: 'VariableDeclaration',
          kind: 'let',
          declarations: [
            {
              type: 'VariableDeclarator',
              id: makeId(itId),
              init: makeCall('__$el_asyncIter', [
                transformExpression(stmt.right, insideAsync),
              ]),
              start: 0,
              end: 0,
            },
            {
              type: 'VariableDeclarator',
              id: makeId(stepId),
              init: null,
              start: 0,
              end: 0,
            },
          ],
          start: 0,
          end: 0,
        };
        const nextYieldExpr: acorn.YieldExpression = {
          type: 'YieldExpression',
          argument: {
            type: 'CallExpression',
            callee: {
              type: 'MemberExpression',
              object: makeId(itId),
              property: makeId('next'),
              computed: false,
              optional: false,
              start: 0,
              end: 0,
            },
            arguments: [],
            optional: false,
            start: 0,
            end: 0,
          },
          delegate: false,
          start: 0,
          end: 0,
        };
        const stepAssignExpr: acorn.AssignmentExpression = {
          type: 'AssignmentExpression',
          operator: '=',
          left: makeId(stepId),
          right: nextYieldExpr,
          start: 0,
          end: 0,
        };
        const testExpr: acorn.UnaryExpression = {
          type: 'UnaryExpression',
          operator: '!',
          prefix: true,
          argument: {
            type: 'MemberExpression',
            object: stepAssignExpr,
            property: makeId('done'),
            computed: false,
            optional: false,
            start: 0,
            end: 0,
          },
          start: 0,
          end: 0,
        };
        const stepValueExpr: acorn.MemberExpression = {
          type: 'MemberExpression',
          object: makeId(stepId),
          property: makeId('value'),
          computed: false,
          optional: false,
          start: 0,
          end: 0,
        };
        let bindStmt: acorn.Statement;
        if (stmt.left.type === 'VariableDeclaration') {
          const decl = stmt.left.declarations[0];
          bindStmt = {
            type: 'VariableDeclaration',
            kind: stmt.left.kind,
            declarations: [
              {
                type: 'VariableDeclarator',
                id: transformPattern(decl.id, insideAsync),
                init: stepValueExpr,
                start: 0,
                end: 0,
              },
            ],
            start: 0,
            end: 0,
          };
        } else {
          bindStmt = makeExprStmt({
            type: 'AssignmentExpression',
            operator: '=',
            left: transformPattern(stmt.left, insideAsync),
            right: stepValueExpr,
            start: 0,
            end: 0,
          });
        }
        const transformedLoopBody = transformLoopBody(
          stmt.body,
          loopLine,
          insideAsync
        );
        return {
          type: 'ForStatement',
          init: iterDecl,
          test: testExpr,
          update: null,
          body: makeBlock([bindStmt, ...transformedLoopBody.body]),
          start: 0,
          end: 0,
        };
      }
      return {
        ...stmt,
        left:
          stmt.left.type === 'VariableDeclaration'
            ? (transformStatement(stmt.left, insideAsync) as acorn.VariableDeclaration)
            : transformPattern(stmt.left, insideAsync),
        right: transformExpression(stmt.right, insideAsync),
        body: transformLoopBody(stmt.body, getLine(stmt), insideAsync),
      };
    }

    case 'SwitchStatement':
      return {
        ...stmt,
        discriminant: transformExpression(stmt.discriminant, insideAsync),
        cases: stmt.cases.map((sc) => ({
          ...sc,
          test: sc.test ? transformExpression(sc.test, insideAsync) : null,
          consequent: transformStatementList(sc.consequent, insideAsync),
        })),
      };

    case 'TryStatement': {
      const transformedCatch = stmt.handler
        ? transformBlockStatement(stmt.handler.body, insideAsync)
        : null;
      return {
        ...stmt,
        block: transformBlockStatement(stmt.block, insideAsync),
        handler:
          stmt.handler && transformedCatch
            ? {
                ...stmt.handler,
                param: stmt.handler.param
                  ? transformPattern(stmt.handler.param, insideAsync)
                  : null,
                body: {
                  ...transformedCatch,
                  body: [makeCatchAbortCheck(), ...transformedCatch.body],
                },
              }
            : null,
        finalizer: stmt.finalizer
          ? transformBlockStatement(stmt.finalizer, insideAsync)
          : null,
      };
    }

    case 'LabeledStatement':
      return {
        ...stmt,
        body: transformStatement(stmt.body, insideAsync),
      };

    case 'ClassDeclaration':
      return {
        ...stmt,
        superClass: stmt.superClass
          ? transformExpression(stmt.superClass, insideAsync)
          : null,
        body: transformClassBody(stmt.body, insideAsync),
      };

    case 'FunctionDeclaration':
      return transformFunctionDeclaration(stmt);

    default:
      return stmt;
  }
}

function transformClassBody(
  body: acorn.ClassBody,
  insideAsync: boolean
): acorn.ClassBody {
  return {
    ...body,
    body: body.body.map((item) => {
      if (item.type === 'MethodDefinition') {
        const hint =
          item.key.type === 'Identifier' ? item.key.name : 'method';
        return {
          ...item,
          key: item.computed
            ? transformExpression(item.key as acorn.Expression, insideAsync)
            : item.key,
          value: transformFunctionExpression(item.value, hint),
        };
      }
      if (item.type === 'PropertyDefinition') {
        return {
          ...item,
          key: item.computed
            ? transformExpression(item.key as acorn.Expression, insideAsync)
            : item.key,
          value: item.value
            ? transformExpression(
                item.value,
                insideAsync,
                item.key.type === 'Identifier' ? item.key.name : undefined
              )
            : null,
        };
      }
      if (item.type === 'StaticBlock') {
        return {
          ...item,
          body: transformStatementList(item.body, false),
        };
      }
      return item;
    }),
  };
}

function transformPattern(
  pattern: acorn.Pattern,
  insideAsync: boolean,
  inFunctionParam = false
): acorn.Pattern {
  switch (pattern.type) {
    case 'AssignmentPattern': {
      const transformedRight = transformExpression(pattern.right, insideAsync);
      return {
        ...pattern,
        left: transformPattern(pattern.left, insideAsync, inFunctionParam),
        right:
          inFunctionParam && shouldWrapParamExpr(pattern.right)
            ? wrapEvalParam(transformedRight)
            : transformedRight,
      };
    }
    case 'ArrayPattern':
      return {
        ...pattern,
        elements: pattern.elements.map((el) =>
          el ? transformPattern(el, insideAsync, inFunctionParam) : null
        ),
      };
    case 'ObjectPattern':
      return {
        ...pattern,
        properties: pattern.properties.map((prop) => {
          if (prop.type === 'RestElement') {
            return {
              ...prop,
              argument: transformPattern(prop.argument, insideAsync, inFunctionParam),
            };
          }
          const rawKey = prop.key as acorn.Expression;
          const transformedKey = prop.computed
            ? transformExpression(rawKey, insideAsync)
            : prop.key;
          return {
            ...prop,
            key:
              prop.computed && inFunctionParam && shouldWrapParamExpr(rawKey)
                ? wrapEvalParam(transformedKey as acorn.Expression)
                : transformedKey,
            value: transformPattern(prop.value, insideAsync, inFunctionParam),
          };
        }),
      };
    case 'RestElement':
      return {
        ...pattern,
        argument: transformPattern(pattern.argument, insideAsync, inFunctionParam),
      };
    default:
      return pattern;
  }
}

function transformExpression(
  expr: acorn.Expression,
  insideAsync: boolean,
  hintName?: string
): acorn.Expression {
  switch (expr.type) {
    case 'AwaitExpression': {
      const arg = transformExpression(expr.argument, insideAsync);
      if (insideAsync) {
        return {
          type: 'YieldExpression',
          argument: arg,
          delegate: false,
          start: 0,
          end: 0,
        };
      }
      return { ...expr, argument: arg };
    }

    case 'FunctionExpression':
      return transformFunctionExpression(expr, hintName);

    case 'ArrowFunctionExpression':
      return transformArrowFunctionExpression(expr, hintName);

    case 'CallExpression': {
      const argHint = inferCalleeHint(expr.callee);
      return {
        ...expr,
        callee:
          expr.callee.type === 'Super'
            ? expr.callee
            : transformExpression(expr.callee, insideAsync),
        arguments: expr.arguments.map((arg, idx) =>
          arg.type === 'SpreadElement'
            ? {
                ...arg,
                argument: transformExpression(arg.argument, insideAsync),
              }
            : transformExpression(
                arg,
                insideAsync,
                idx === 0 ? argHint : undefined
              )
        ),
      };
    }

    case 'NewExpression': {
      const argHint = inferCalleeHint(expr.callee);
      return {
        ...expr,
        callee: transformExpression(expr.callee, insideAsync),
        arguments: expr.arguments.map((arg, idx) =>
          arg.type === 'SpreadElement'
            ? {
                ...arg,
                argument: transformExpression(arg.argument, insideAsync),
              }
            : transformExpression(
                arg,
                insideAsync,
                idx === 0 ? argHint : undefined
              )
        ),
      };
    }

    case 'AssignmentExpression': {
      const leftHint =
        expr.left.type === 'Identifier'
          ? expr.left.name
          : expr.left.type === 'MemberExpression' &&
              expr.left.property.type === 'Identifier'
            ? expr.left.property.name
            : undefined;
      return {
        ...expr,
        left:
          expr.left.type === 'MemberExpression'
            ? (transformExpression(expr.left, insideAsync) as acorn.MemberExpression)
            : transformPattern(expr.left, insideAsync),
        right: transformExpression(expr.right, insideAsync, leftHint),
      };
    }

    case 'BinaryExpression':
      return {
        ...expr,
        left:
          expr.left.type === 'PrivateIdentifier'
            ? expr.left
            : transformExpression(expr.left, insideAsync),
        right: transformExpression(expr.right, insideAsync),
      };

    case 'LogicalExpression':
      return {
        ...expr,
        left: transformExpression(expr.left, insideAsync),
        right: transformExpression(expr.right, insideAsync),
      };

    case 'UnaryExpression':
    case 'UpdateExpression':
      return {
        ...expr,
        argument: transformExpression(expr.argument, insideAsync),
      };

    case 'ConditionalExpression':
      return {
        ...expr,
        test: transformExpression(expr.test, insideAsync),
        consequent: transformExpression(expr.consequent, insideAsync),
        alternate: transformExpression(expr.alternate, insideAsync),
      };

    case 'SequenceExpression':
      return {
        ...expr,
        expressions: expr.expressions.map((e) =>
          transformExpression(e, insideAsync)
        ),
      };

    case 'ArrayExpression':
      return {
        ...expr,
        elements: expr.elements.map((el) => {
          if (!el) return null;
          if (el.type === 'SpreadElement') {
            return {
              ...el,
              argument: transformExpression(el.argument, insideAsync),
            };
          }
          return transformExpression(el, insideAsync);
        }),
      };

    case 'ObjectExpression':
      return {
        ...expr,
        properties: expr.properties.map((prop) => {
          if (prop.type === 'SpreadElement') {
            return {
              ...prop,
              argument: transformExpression(prop.argument, insideAsync),
            };
          }
          const propHint =
            prop.key.type === 'Identifier' ? prop.key.name : undefined;
          return {
            ...prop,
            key: prop.computed
              ? transformExpression(prop.key as acorn.Expression, insideAsync)
              : prop.key,
            value: transformExpression(
              prop.value as acorn.Expression,
              insideAsync,
              propHint
            ),
          };
        }),
      };

    case 'MemberExpression':
      return {
        ...expr,
        object:
          expr.object.type === 'Super'
            ? expr.object
            : transformExpression(expr.object, insideAsync),
        property:
          expr.computed && expr.property.type !== 'PrivateIdentifier'
            ? transformExpression(expr.property as acorn.Expression, insideAsync)
            : expr.property,
      };

    case 'ChainExpression':
      return {
        ...expr,
        expression: transformExpression(
          expr.expression,
          insideAsync
        ) as acorn.ChainExpression['expression'],
      };

    case 'TemplateLiteral':
      return {
        ...expr,
        expressions: expr.expressions.map((e) =>
          transformExpression(e, insideAsync)
        ),
      };

    case 'TaggedTemplateExpression':
      return {
        ...expr,
        tag: transformExpression(expr.tag, insideAsync),
        quasi: transformExpression(
          expr.quasi,
          insideAsync
        ) as acorn.TemplateLiteral,
      };

    case 'ClassExpression':
      return {
        ...expr,
        superClass: expr.superClass
          ? transformExpression(expr.superClass, insideAsync)
          : null,
        body: transformClassBody(expr.body, insideAsync),
      };

    case 'YieldExpression':
      return {
        ...expr,
        argument: expr.argument
          ? transformExpression(expr.argument, insideAsync)
          : null,
      };

    default:
      return expr;
  }
}

export function instrumentAst(program: acorn.Program): string {
  tempVarCounter = 0;
  const transformedProgram: acorn.Program = {
    ...program,
    body: transformStatementList(program.body as acorn.Statement[], false),
  };

  return generate(transformedProgram);
}

import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { jsx, jsxs } from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import * as dashboard from './dashboard';

function page(name: string) {
  return readFileSync(new URL(`../pages/${name}.tsx`, import.meta.url), 'utf8');
}

it('the dashboard card averages only valid completed scores', () => {
  const declaration = page('dashboard').match(/const avgRiskScore = [\s\S]+?;/)?.[0];
  assert.ok(declaration);
  const completedContracts = [80, 60, Infinity].map(overallRiskScore => ({
    status: 'completed', overallRiskScore,
  }));
  assert.equal(runInNewContext(`${declaration}\navgRiskScore`, {
    ...dashboard, completedContracts, contracts: completedContracts,
  }), 70);
});

it('both dashboard risk sorts use bounded scores and put invalid scores last', () => {
  const source = page('dashboard');
  const directionCases = source.match(/case 'risk-desc':[\s\S]*?(?=case 'name-asc':)/)?.[0];
  assert.ok(directionCases);
  const filtered = [150, 100, Infinity, 50, -40, 0, NaN].map(overallRiskScore => ({ overallRiskScore }));
  for (const [sortBy, expected] of [
    ['risk-desc', [150, 100, 50, -40, 0, Infinity, NaN]],
    ['risk-asc', [-40, 0, 50, 150, 100, Infinity, NaN]],
  ] as const) {
    const result = runInNewContext(`(() => { switch (sortBy) { ${directionCases} } })()`, {
      ...dashboard, filtered, sortBy,
    });
    assert.deepEqual(Array.from(result, (row: { overallRiskScore: number }) => row.overallRiskScore), expected);
  }
});

function renderScoreDisplay(line: string, bindings: Record<string, unknown>) {
  const output = ts.transpileModule(`export const node = <>${line.trim()}</>;`, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = { node: null };
  runInNewContext(output, {
    exports,
    require: () => ({ jsx, jsxs, Fragment: Symbol.for('react.fragment') }),
    ...bindings,
  });
  return renderToStaticMarkup(exports.node);
}

it('dashboard rows omit invalid scores and display bounded finite scores', () => {
  const line = page('dashboard').split('\n').find(line => line.includes('riskColors[risk]'));
  assert.ok(line);
  for (const [overallRiskScore, expected] of [[Infinity, ''], [150, '100 / 100']] as const) {
    const contract = { overallRiskScore };
    const declaration = page('dashboard').match(/const riskScore = [^;]+;/)?.[0];
    const riskScore = declaration && runInNewContext(`${declaration} riskScore`, { ...dashboard, contract });
    const markup = renderScoreDisplay(line, {
      completed: true, contract, riskScore, risk: 'critical', riskColors: { critical: '' },
      number: new Intl.NumberFormat('en'),
    });
    if (expected) assert.ok(markup.includes(expected));
    else assert.equal(markup, '');
  }
});

it('all three clause score displays hide invalid values and still show zero', () => {
  const displays = page('contract-view').split('\n').filter(line =>
    line.includes('riskScore') && /<(span|p|Badge)\b/.test(line));
  assert.equal(displays.length, 3);
  for (const line of displays) {
    for (const riskScore of [undefined, NaN, Infinity, -Infinity, 0]) {
      const clause = { riskLevel: 'low', riskScore };
      const markup = renderScoreDisplay(line, { Badge: 'span', clause, selectedClause: clause });
      assert.doesNotMatch(markup, /NaN|Infinity/);
      if (riskScore === 0) assert.match(markup, />0<|\(0 \/ 100\)/);
    }
  }
});

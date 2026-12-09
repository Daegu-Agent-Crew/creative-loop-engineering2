import { RULES } from './engine.js';

// Explanations (why) and agent names are not part of an observed execution.
// Include both fills and mark-to-market equity: equal trades with different
// exposure must not be mistaken for the same economic path.
export function executionKey(result) {
  return JSON.stringify({
    symbol: result.symbol,
    events: (result.events || []).map(({ type, k, side, px, pnl }) => ({ type, k, side, px, pnl })),
    curve: result.curve || [],
  });
}

// Compare effective executable settings, not identity, prose, or research notes.
export function configKey(rule) {
  if (!rule) return null;
  return JSON.stringify({
    symbol: rule.symbol,
    leverage: rule.leverage,
    max_trades: rule.max_trades ?? RULES.max_trades,
    cooldown_bars: rule.cooldown_bars ?? 0,
    entry: (rule.entry || []).map(({ side, when = [] }) => ({
      side,
      when: when.map(({ ind, n, m, op, v }) => ({ ind, n: n ?? 12, m: m ?? 24, op, v })),
    })),
    exit: {
      stop_pct: rule.exit?.stop_pct,
      take_pct: rule.exit?.take_pct,
      max_hold_bars: rule.exit?.max_hold_bars ?? RULES.match_bars,
    },
  });
}

export function annotatePaths(results, strategies) {
  const rules = new Map(strategies.map(rule => [rule.agent, rule]));
  const pathGroups = new Map();
  const configGroups = new Map();
  for (const result of results) {
    const path = executionKey(result);
    const config = configKey(rules.get(result.agent));
    if (!pathGroups.has(path)) pathGroups.set(path, []);
    pathGroups.get(path).push(result.agent);
    if (config !== null) {
      if (!configGroups.has(config)) configGroups.set(config, []);
      configGroups.get(config).push(result.agent);
    }
  }
  for (const result of results) {
    result.path_twins = pathGroups.get(executionKey(result)).filter(agent => agent !== result.agent);
    result.unique_path = result.path_twins.length === 0;
    result.config_twins = (configGroups.get(configKey(rules.get(result.agent))) || [])
      .filter(agent => agent !== result.agent);
  }
  return { distinct: pathGroups.size, total: results.length };
}

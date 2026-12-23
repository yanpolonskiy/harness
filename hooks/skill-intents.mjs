export const canonical = name => name.split(':').at(-1);
const prohibited = /(?:^|\s)(?:do not\s|don’t\s|don't\s|never\s|не\s+(?:используй|применяй|меняй|исправляй|перерабатывай|делай|запускай|вызывай|трогай|надо|нужно)(?:\s|$))/iu;
export function requestedSkills(prompt, catalog) {
  const plain = prompt.replace(/```[\s\S]*?```|"[^"\n]*"|«[^»]*»/g, ' ')
    .replace(/`([^`]*)`/g, (_, content) => /^[$/](?:[a-z0-9_-]+:)?[a-z0-9_-]+$/i.test(content) ? content : ' ');
  const known = new Set(catalog.routes.map(route => route.skill));
  const namespace = catalog.namespace ?? 'agent-harness';
  return plain.split(/[.!?;\n]+/).flatMap(sentence => {
    const leading = sentence.trim().replace(/^(?:(?:please|could you|can you|would you|will you|мог бы ты|можешь|можете|пожалуйста)[,\s]+)+/iu, '');
    const explanatory = /^(?:what|which|why|how|explain|describe|что|какие|почему|как|объясни|объяснить|расскажи|переведи|translate)(?:\s|:)/iu.test(leading);
    const questionRoutes = new Set(explanatory ? catalog.routes.filter(route =>
      (route.questionAny ?? []).some(pattern => new RegExp(pattern, 'iu').test(leading))).map(route => route.skill) : []);
    if ((explanatory && questionRoutes.size === 0) || /^(?:when|когда)(?:\s|,)/iu.test(leading) ||
      /(?:\bonly if\b|только если)/iu.test(leading)) return [];
    const conditions = leading.match(/(?:^|[\s,])(?:if|unless|если)(?=[\s,])/giu) ?? [];
    if (conditions.length) {
      if (conditions.length !== 1 || explanatory) return [];
      const scenario = catalog.routes.find(route =>
        route.conditionAny?.some(pattern => new RegExp(pattern, 'iu').test(leading)) &&
        !route.exclude?.some(pattern => new RegExp(pattern, 'iu').test(leading)));
      return scenario ? [{ choices: [scenario.skill] }] : [];
    }
    if (prohibited.exec(leading)?.index === 0) {
      const positive = leading.match(/,\s*(?:just|instead|только|лучше)\s+(.+)$/iu);
      if (!positive || prohibited.exec(positive[1])?.index === 0) return [];
      return requestedSkills(positive[1], catalog);
    }
    const clauses = prohibited.test(sentence) ? sentence.split(',') : [sentence];
    return clauses.flatMap(clause => {
      const prohibition = prohibited.exec(clause);
      if (prohibition) clause = clause.slice(0, prohibition.index);
      const explicitTokens = explanatory ? [] : [...clause.matchAll(/(?:^|\s)[$/]((?:[a-z0-9_-]+:)?[a-z0-9_-]+)(?=$|\s|[,.:!?])/gi)];
      const foreign = new Set(explicitTokens.filter(match => match[1].includes(':') && !match[1].startsWith(namespace + ':')).map(match => canonical(match[1])));
      const contrasted = match => /(?:^|\s)(?:instead\s+of|rather\s+than|not|вместо|а\s+не)\s*$/iu.test(clause.slice(0, match.index));
      const matches = explicitTokens.filter(match => !contrasted(match) && known.has(canonical(match[1])) &&
        (!match[1].includes(':') || match[1].startsWith(namespace + ':')))
        .map(match => ({ index: match.index, priority: -1, skill: canonical(match[1]) }));
      catalog.routes.forEach((route, priority) => {
        if ((explanatory && !questionRoutes.has(route.skill)) || foreign.has(route.skill) || (route.exclude ?? []).some(pattern => new RegExp(pattern, 'iu').test(clause))) return;
        for (const pattern of [...route.any, ...(explanatory ? route.questionAny ?? [] : [])]) {
          for (const match of clause.matchAll(new RegExp(pattern, 'giu'))) {
            if (/(?:^|\s)не\s+$/iu.test(clause.slice(0, match.index))) continue;
            matches.push({ index: match.index, priority, skill: route.skill });
          }
        }
      });
      matches.sort((a, b) => a.index - b.index || a.priority - b.priority);
      const groups = [];
      for (const match of matches) {
        const last = groups.at(-1);
        if (last?.index === match.index) last.choices.push(match.skill);
        else groups.push({ index: match.index, explicit: false, choices: [match.skill] });
      }
      return groups;
    });
  });
}
export function pick(requested, installed) {
  const result = [];
  for (const group of requested) {
    const available = group.choices.filter(id => installed.has(id));
    for (const id of group.explicit ? available : available.slice(0, 1)) {
      if (!result.includes(id)) result.push(id);
    }
  }
  return result;
}

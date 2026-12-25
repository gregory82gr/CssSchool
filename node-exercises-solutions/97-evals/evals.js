export async function runEvals(cases, ask) {
  const failed = [];
  for (const { question, include = [], exclude = [] } of cases) {
    let answer;
    let ok = false;
    try {
      answer = await ask(question);
      const text = answer.toLowerCase();
      ok = include.every((x) => text.includes(x.toLowerCase())) && !exclude.some((x) => text.includes(x.toLowerCase()));
    } catch (err) {
      answer = 'ERROR: ' + err.message;
    }
    if (!ok) failed.push({ question, answer });
  }
  return { passed: cases.length - failed.length, total: cases.length, failed };
}

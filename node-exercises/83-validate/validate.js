// The validator from chapter 71: the same code works in the browser and in Node.js.
// Gives back the message of the FIRST rule that fails, or '' when all pass.
export function validate(value, rules) {
  for (const rule of rules) {
    if (!rule.test(value)) {
      return rule.message;
    }
  }
  return '';
}

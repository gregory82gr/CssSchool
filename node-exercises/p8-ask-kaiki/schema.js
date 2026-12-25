// The form of every answer: structured output, chapter 106.
// The API makes sure of the form. It cannot make sure that the content is true.
export const ANSWER_SCHEMA = {
  type: 'object',
  properties: {
    canAnswer: { type: 'boolean', description: 'false if the timetable and the notices do not contain the answer' },
    answer: { type: 'string', description: 'One or two short sentences, plain text, without prices' },
    routeIds: { type: 'array', items: { type: 'integer' }, description: 'The ids of the ferries that the answer is about, best first' },
  },
  required: ['canAnswer', 'answer', 'routeIds'],
  additionalProperties: false,
};

const form = document.querySelector('#ask');
const answer = document.querySelector('#answer');
const ferries = document.querySelector('#ferries');

function ferryItem(route) {
  const li = document.createElement('li');
  li.textContent = `${route.depart} · ${route.from} → ${route.to} · ${route.company} · €${route.price}`;
  return li;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  answer.textContent = 'Kaiki is thinking…';
  ferries.replaceChildren();
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: form.elements.question.value }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    // Step 3: this line trusts the text of a model
    answer.innerHTML = data.answer;
    ferries.append(...data.routes.map(ferryItem));
  } catch (err) {
    answer.textContent = err.message || 'Something went wrong.';
  } finally {
    button.disabled = false;
  }
});

// The Kaiki page: it talks to the API of Project 5 with fetch.
// The page and the API come from the same server, so the addresses start with /api.
const $ = (selector) => document.querySelector(selector);
const search = $('#search');
const status = $('#status');
const list = $('#routes');
const bookForm = $('#book');
const money = (n) => '€' + n.toFixed(2);

// One function for every call (chapter 83)
async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong.');
    error.fields = data.errors || {};
    throw error;
  }
  return data;
}

function routeCard(route) {
  const li = document.createElement('li');
  li.className = 'route';
  const info = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = route.from + ' → ' + route.to;
  const line = document.createElement('p');
  line.textContent = route.depart + ' · ' + route.company + ' · ' +
    (route.seatsLeft > 0 ? route.seatsLeft + ' seats left' : 'full');
  info.append(title, line);
  const price = document.createElement('p');
  price.className = 'price';
  price.textContent = money(route.price);
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Book';
  button.disabled = route.seatsLeft === 0;
  button.setAttribute('aria-label', 'Book ' + route.from + ' → ' + route.to + ' at ' + route.depart);
  button.addEventListener('click', () => choose(route));
  li.append(info, price, button);
  return li;
}

async function loadRoutes() {
  const button = search.querySelector('button');
  button.disabled = true;
  status.textContent = 'Loading…';
  try {
    const query = new URLSearchParams({ sort: search.elements.sort.value });
    if (search.elements.to.value.trim()) query.set('to', search.elements.to.value.trim());
    const routes = await api('/api/routes?' + query);
    list.replaceChildren(...routes.map(routeCard));
    status.textContent = routes.length === 0 ? 'No ferries go there. Try another island.'
      : routes.length === 1 ? '1 ferry' : routes.length + ' ferries';
  } catch (err) {
    status.textContent = 'Could not load the ferries. ' + err.message;
  } finally {
    button.disabled = false;
  }
}

function choose(route) {
  bookForm.elements.routeId.value = route.id;
  $('#chosen').textContent = route.from + ' → ' + route.to + ', ' + route.depart + ', ' + money(route.price) + ' a seat';
  $('#booking').hidden = false;
  $('#booking-title').focus();
}

function showErrors(errors) {
  for (const field of ['name', 'email', 'seats']) {
    $('#' + field + '-error').textContent = errors[field] || '';
    bookForm.elements[field].setAttribute('aria-invalid', field in errors);
  }
}

bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = bookForm.querySelector('button');
  button.disabled = true;
  $('#book-status').textContent = 'Booking…';
  try {
    const data = Object.fromEntries(new FormData(bookForm));
    const booking = await api('/api/bookings', { method: 'POST', body: data });
    showErrors({});
    localStorage.setItem('kaiki-booking', booking.id);
    $('#book-status').textContent = '';
    $('#booking').hidden = true;
    showMine(booking);
    loadRoutes();
  } catch (err) {
    showErrors(err.fields || {});
    $('#book-status').textContent = err.message;
  } finally {
    button.disabled = false;
  }
});

function showMine(booking) {
  // The name in bold, but always as text: never innerHTML with what people typed
  const who = document.createElement('b');
  who.textContent = booking.name;
  $('#mine-text').replaceChildren('Booking ' + booking.id + ': ' + booking.seats + ' seat(s) for ', who, '.');
  $('#mine').hidden = false;
  $('#mine-title').focus();
}

$('#cancel').addEventListener('click', async () => {
  const id = localStorage.getItem('kaiki-booking');
  try {
    await api('/api/bookings/' + id, { method: 'DELETE' });
  } catch {
    // Already gone: nothing to cancel
  }
  localStorage.removeItem('kaiki-booking');
  $('#mine').hidden = true;
  await loadRoutes();
  status.textContent = 'Your booking was cancelled. ' + status.textContent;
});

search.addEventListener('submit', (event) => {
  event.preventDefault();
  loadRoutes();
});

// Islands for the search box, and the booking from last time
async function start() {
  await loadRoutes();
  const islands = [...new Set([...list.querySelectorAll('h3')].map((h) => h.textContent.split(' → ')[1]))].sort();
  $('#islands').replaceChildren(...islands.map((name) => Object.assign(document.createElement('option'), { value: name })));
  const id = localStorage.getItem('kaiki-booking');
  if (id) {
    try {
      showMine(await api('/api/bookings/' + id));
    } catch {
      localStorage.removeItem('kaiki-booking');
    }
  }
}
start();

const $ = (selector) => document.querySelector(selector);

// Makes an element with a class and a text. The text can never become HTML
function el(tag, className, text) {
  const made = document.createElement(tag);
  if (className) made.className = className;
  if (text !== undefined) made.textContent = text;
  return made;
}

// Asks the API. The answer: { ok, status, data }. Without a connection: { ok: false, data: { error } }
async function ask(path, options) {
  try {
    const response = await fetch('/api' + path, options);
    return { ok: response.ok, status: response.status, data: await response.json() };
  } catch {
    return { ok: false, status: 0, data: { error: 'There is no connection. Please try again.' } };
  }
}

/* ---------- Search ---------- */
const search = $('#search');
let ferries = []; // what is on the screen now
let searches = 0;

// 330 is 5 h 30 min
function duration(minutes) {
  const h = Math.floor(minutes / 60), min = minutes % 60;
  return [h && h + ' h', min && min + ' min'].filter(Boolean).join(' ');
}
// 21:00 and 540 minutes are 06:00 (next day)
function arrival(depart, minutes) {
  const [h, m] = depart.split(':').map(Number);
  const end = h * 60 + m + minutes;
  const two = (n) => String(n).padStart(2, '0');
  return two(Math.floor(end / 60) % 24) + ':' + two(end % 60) + (end >= 24 * 60 ? ' (next day)' : '');
}
function seatsText(n) {
  if (n === 0) return 'full';
  return n === 1 ? '1 seat left' : n + ' seats left';
}

function ferryCard(ferry) {
  const card = el('li', 'ferry');
  const button = el('button', '', ferry.seatsLeft === 0 ? 'Full' : 'Book');
  button.type = 'button';
  button.dataset.id = ferry.id;
  button.disabled = ferry.seatsLeft === 0;
  button.setAttribute('aria-label', button.textContent + ', ' + ferry.depart + ' to ' + ferry.to);
  card.append(
    el('h3', '', ferry.depart + ' → ' + arrival(ferry.depart, ferry.minutes)),
    el('p', '', ferry.company + ' · ' + duration(ferry.minutes)),
    el('p', 'ferry__price', '€' + ferry.price + ' · ' + seatsText(ferry.seatsLeft)),
    button,
  );
  return card;
}

async function showFerries() {
  const mine = ++searches;
  $('#status').textContent = 'Looking for ferries…';
  const { ok, data } = await ask('/departures?' + new URLSearchParams(new FormData(search)));
  if (mine !== searches) return; // a newer search has begun: this answer is old
  ferries = ok ? data : [];
  $('#results').replaceChildren(...ferries.map(ferryCard));
  if (!ok) $('#status').textContent = data.error;
  else if (ferries.length === 0) $('#status').textContent = 'No ferries on this day. Try another day.';
  else $('#status').textContent = ferries.length === 1 ? '1 ferry' : ferries.length + ' ferries';
}

search.addEventListener('submit', (event) => {
  event.preventDefault();
  showFerries();
});

async function begin() {
  $('#results').replaceChildren();
  // Today in Greece, as 2027-08-15: Swedish dates are written like this
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Athens' });
  search.elements.day.min = today;
  search.elements.day.value = today;
  const { ok, data } = await ask('/ports');
  if (!ok) {
    $('#status').textContent = data.error;
    return;
  }
  for (const field of ['from', 'to']) {
    search.elements[field].replaceChildren(new Option('Choose…', ''), ...data[field].map((name) => new Option(name)));
  }
}
begin();

/* ---------- Book ---------- */
const dialog = $('#book-dialog');
const form = $('#book');
let chosen = null; // the ferry in the dialog

function showErrors(errors) {
  for (const field of ['name', 'email', 'seats']) {
    $('#' + field + '-error').textContent = errors[field] ?? '';
    form.elements[field].setAttribute('aria-invalid', field in errors);
  }
  const first = ['name', 'email', 'seats'].find((field) => field in errors);
  if (first) form.elements[first].focus();
}

// One listener for all cards, also for those that come later
$('#results').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  chosen = ferries.find((ferry) => ferry.id === Number(button.dataset.id));
  $('#book-ferry').textContent = chosen.from + ' to ' + chosen.to + ', ' + chosen.day + ' at ' + chosen.depart + ', €' + chosen.price + ' for each seat';
  $('#book-status').textContent = '';
  showErrors({});
  dialog.showModal();
});
$('#book-close').addEventListener('click', () => dialog.close());

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button:not([type])');
  if (button.disabled) return; // a second press while we wait
  button.disabled = true;
  $('#book-status').textContent = '';
  const { ok, data } = await ask('/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      departureId: chosen.id,
      name: form.elements.name.value,
      email: form.elements.email.value,
      seats: Number(form.elements.seats.value),
    }),
  });
  button.disabled = false;
  showErrors(data.errors ?? {});
  if (!ok) {
    if (!data.errors) $('#book-status').textContent = data.error;
    return;
  }
  dialog.close();
  showBooking(data, 'You are on board! Write down your code: ' + data.code);
  $('#mine-title').focus();
  showFerries(); // the free seats have changed
});

/* ---------- My booking ---------- */
function showBooking(booking, message) {
  $('#mine-status').textContent = message;
  if (!booking) {
    $('#mine').replaceChildren();
    return;
  }
  const ticket = el('dl', 'ticket');
  const line = (name, text, className) => ticket.append(el('dt', '', name), el('dd', className, text));
  line('Code', booking.code, 'code');
  line('Ferry', booking.from + ' to ' + booking.to + ', ' + booking.company);
  line('Leaves', booking.day + ' at ' + booking.depart);
  line('For', booking.name + ', ' + booking.email);
  line('Seats', String(booking.seats));
  line('Price', '€' + booking.price * booking.seats);
  $('#mine').replaceChildren(ticket);
  if (booking.cancelled) return;
  const cancel = el('button', 'quiet', 'Cancel this booking');
  cancel.type = 'button';
  cancel.addEventListener('click', () => sure(booking, cancel));
  $('#mine').append(cancel);
}

// The first press only asks. Nothing is cancelled by mistake
function sure(booking, cancel) {
  const yes = el('button', '', 'Yes, cancel it');
  const no = el('button', 'quiet', 'No, keep it');
  yes.type = no.type = 'button';
  const buttons = el('div', 'buttons');
  buttons.append(yes, no);
  cancel.replaceWith(buttons);
  $('#mine-status').textContent = 'Do you really want to cancel?';
  no.focus();
  no.addEventListener('click', () => {
    buttons.replaceWith(cancel);
    $('#mine-status').textContent = '';
    cancel.focus();
  });
  yes.addEventListener('click', async () => {
    yes.disabled = true;
    const { ok, data } = await ask('/bookings/' + booking.code, { method: 'DELETE' });
    if (ok) {
      showBooking(data, 'Your booking is cancelled.');
      if (ferries.length > 0) showFerries();
    } else {
      showBooking(booking, data.error);
    }
    $('#mine-title').focus();
  });
}

$('#find').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('#mine-status').textContent = 'Looking…';
  const { ok, data } = await ask('/bookings/' + encodeURIComponent($('#code').value.trim()));
  if (ok) showBooking(data, data.cancelled ? 'This booking is cancelled.' : 'Here is your booking.');
  else showBooking(null, data.error);
});

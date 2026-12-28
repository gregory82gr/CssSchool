-- The tables of Kaiki: one possible answer to step 2 of Project 11.
-- Have you drawn and written your own first? Then compare.
CREATE TABLE companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE ports (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE routes (
  id INTEGER PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies (id),
  from_id INTEGER NOT NULL REFERENCES ports (id),
  to_id INTEGER NOT NULL REFERENCES ports (id),
  depart TEXT NOT NULL,                              -- '07:25', the time in Greece
  minutes INTEGER NOT NULL CHECK (minutes > 0),      -- how long the trip takes
  price INTEGER NOT NULL CHECK (price >= 0),         -- today's price for one seat, in euros
  CHECK (from_id <> to_id)
) STRICT;
CREATE TABLE departures (
  id INTEGER PRIMARY KEY,
  route_id INTEGER NOT NULL REFERENCES routes (id),
  day TEXT NOT NULL,                                 -- '2027-08-15'
  seats INTEGER NOT NULL CHECK (seats > 0),
  UNIQUE (route_id, day)
) STRICT;
CREATE TABLE bookings (
  code TEXT PRIMARY KEY,
  departure_id INTEGER NOT NULL REFERENCES departures (id),
  name TEXT NOT NULL CHECK (trim(name) <> ''),
  email TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 9),
  price INTEGER NOT NULL CHECK (price >= 0),         -- for one seat, on the day of the booking
  booked_at TEXT NOT NULL,                           -- '2027-08-01 18:30'
  cancelled_at TEXT                                  -- NULL: the booking is valid
) STRICT;
CREATE INDEX bookings_by_departure ON bookings (departure_id);

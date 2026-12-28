-- The database of the Kaiki ferry office: five tables that belong together.
-- Used by the SQL chapters of Web School. Run it in any SQLite database.
CREATE TABLE islands (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  region TEXT NOT NULL
) STRICT;
CREATE TABLE companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE routes (
  id INTEGER PRIMARY KEY,
  from_port TEXT NOT NULL,
  island_id INTEGER NOT NULL REFERENCES islands (id),
  company_id INTEGER NOT NULL REFERENCES companies (id),
  depart TEXT NOT NULL,
  hours REAL NOT NULL CHECK (hours > 0),
  price INTEGER NOT NULL CHECK (price >= 0),
  seats INTEGER NOT NULL CHECK (seats > 0)
) STRICT;
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT
) STRICT;
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY,
  route_id INTEGER NOT NULL REFERENCES routes (id),
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  day TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK (seats > 0)
) STRICT;

INSERT INTO islands (id, name, region) VALUES
  (1, 'Naxos', 'Cyclades'), (2, 'Paros', 'Cyclades'), (3, 'Santorini', 'Cyclades'),
  (4, 'Syros', 'Cyclades'), (5, 'Mykonos', 'Cyclades'), (6, 'Crete', 'Crete'),
  (7, 'Andros', 'Cyclades'), (8, 'Tinos', 'Cyclades'), (9, 'Kea', 'Cyclades'),
  (10, 'Ikaria', 'North Aegean');
INSERT INTO companies (id, name) VALUES
  (1, 'Blue Star'), (2, 'SeaJets'), (3, 'ANEK'), (4, 'Minoan'), (5, 'Golden Star'), (6, 'Kea Lines');
INSERT INTO routes (id, from_port, island_id, company_id, depart, hours, price, seats) VALUES
  (1, 'Piraeus', 1, 1, '07:25', 5.5, 39, 900),
  (2, 'Piraeus', 1, 2, '15:30', 3.5, 72, 400),
  (3, 'Piraeus', 2, 1, '07:25', 4, 36, 900),
  (4, 'Piraeus', 3, 1, '07:00', 8, 49, 900),
  (5, 'Piraeus', 4, 1, '08:00', 3, 31, 900),
  (6, 'Piraeus', 5, 1, '07:30', 5, 42, 900),
  (7, 'Piraeus', 6, 3, '21:00', 9, 40, 1200),
  (8, 'Piraeus', 6, 4, '21:30', 9, 41, 1500),
  (9, 'Rafina', 7, 5, '07:45', 2, 19, 700),
  (10, 'Rafina', 8, 5, '07:45', 4, 32, 700),
  (11, 'Rafina', 5, 2, '09:00', 2.5, 68, 400),
  (12, 'Lavrio', 9, 6, '08:00', 1, 13, 250);
INSERT INTO customers (id, name, email, phone) VALUES
  (1, 'Eleni Pappa', 'eleni@example.com', '210 555 0101'),
  (2, 'Nikos Vlachos', 'nikos@example.com', NULL),
  (3, 'Maria Kosta', 'maria@example.com', '210 555 0103'),
  (4, 'Petros Lamprou', 'petros@example.com', NULL),
  (5, 'Ioanna Fotiou', 'ioanna@example.com', '22850 55505'),
  (6, 'Andreas Rallis', 'andreas@example.com', NULL);
INSERT INTO bookings (id, route_id, customer_id, day, seats) VALUES
  (1, 1, 1, '2027-07-02', 2), (2, 10, 2, '2027-07-02', 1), (3, 2, 3, '2027-07-03', 1),
  (4, 4, 2, '2027-07-03', 2), (5, 1, 1, '2027-07-04', 2), (6, 12, 4, '2027-07-04', 4),
  (7, 11, 3, '2027-07-05', 2), (8, 3, 5, '2027-07-05', 3), (9, 1, 4, '2027-07-06', 1),
  (10, 9, 1, '2027-07-06', 2), (11, 4, 5, '2027-07-07', 2), (12, 8, 2, '2027-07-07', 1),
  (13, 3, 3, '2027-07-08', 2), (14, 10, 5, '2027-07-08', 1);

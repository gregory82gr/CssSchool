// db: an open DatabaseSync with the tables of kaiki.sql. day: the day that is sold, such as '2027-08-15'
export function openStore(db, day) {
  return {
    seatsLeft(routeId) {
      // Your code here
    },
    find(id) {
      // Your code here
    },
    create({ routeId, name, email, seats }) {
      // Your code here
    },
    remove(id) {
      // Your code here
    },
  };
}

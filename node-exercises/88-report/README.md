# 81 · Fix it: count the booked seats

The folder **bookings** holds one JSON file per booking, like `{ "name": "Eleni", "seats": 2 }`, and a text file with notes. `summarise(folder)` in **report.js** should read every `.json` file there and add up the seats:

```
node show.js bookings
3 bookings · 7 seats
```

It crashes. There are three bugs in report.js:

1. `readdir` gives only the file names, such as `eleni.json`. `readFile` needs the whole path: join the folder and the name with `join()` from `node:path`;
2. `readFile` is asynchronous, but there is no `await`, so `text` is a Promise, not the text;
3. the text file `notes.txt` is read as JSON too. Skip every file whose name does not end in `.json`.

Check with `node --test`.

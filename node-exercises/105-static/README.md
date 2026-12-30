# 97 · Fix it: files from outside the public folder

**server.js** serves the files of the Kaiki page from `public/`. Open it with `node start.js` and http://localhost:3000: the text is there, but the page has no style and no script. And there is something worse. Fix the two bugs:

1. **The page has no style and no script.** In the browser’s DevTools (chapter 103), the Console says the stylesheet and the script were refused: they arrive as `application/octet-stream`, and with `nosniff` the browser will not guess. Add `.css` (`text/css; charset=utf-8`) and `.js` (`text/javascript; charset=utf-8`) to `TYPES`.
2. **Anyone can read private files.** The server joins the address to the `public` folder, and `..` means “the folder above”. Try it (the `%2f` is a `/` that the browser does not tidy up):

   ```
   $ curl "http://localhost:3000/..%2fprivate%2fnotes.txt"
   Private notes, NOT for the website.
   ```

   This is called **path traversal**. After `join`, check that the file is still inside `public`: `file.startsWith(PUBLIC + sep)` (import `sep` from `node:path`). If not, answer 404.

Check with `node --test`.

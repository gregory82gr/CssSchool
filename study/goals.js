/* The learning goals of every chapter and project: what the student can do afterwards, and which
   chapters to know first. window.GOALS[id] = { needs: [ids], can: [texts] }. In the texts, `code` is code.
   Every goal starts with a verb that can be seen and tested (build, explain, choose, find…), not with
   "know" or "understand", so that a teacher can copy it into a syllabus. `needs` names only the
   chapters that this one leans on directly; they always come earlier in the course.
   renderGoals() in index.html shows them at the top of the chapter, and the page "For teachers" all together. */
window.GOALS = {
  /* ---------- Level 1 ---------- */
  ch01: { needs: [], can: [
    'Say what HTML, CSS and JavaScript each do in a page',
    'Name the parts of an element: opening tag, attribute, content, closing tag',
    'Write elements inside each other and close them in the right order',
  ] },
  ch02: { needs: ['ch01'], can: [
    'Write a complete HTML page from an empty file: doctype, `html`, head and body',
    'Say which information belongs in the head and which in the body',
    'Explain what the viewport line changes on a phone',
  ] },
  ch03: { needs: ['ch02'], can: [
    'Give a page an outline with headings that skip no level',
    'Choose between bulleted, numbered and nested lists',
    'Mark important and stressed words by meaning, and write special characters with entities',
  ] },
  ch04: { needs: ['ch02'], can: [
    'Link to other sites, to your own files, to a place in a page, and to an email or phone number',
    'Choose between an absolute and a relative path',
    'Write alt text that fits the job of the image, and leave it empty for decoration',
  ] },
  ch05: { needs: ['ch03', 'ch04'], can: [
    'Divide a page into header, nav, main, aside and footer',
    'Choose between `article`, `section` and `div`',
    'Predict whether an element starts a new line or stays in the text',
  ] },
  ch06: { needs: ['ch02'], can: [
    'Write a CSS rule and name its selector, property and value',
    'Link a stylesheet to a page, and say why this is better than `style` attributes',
    'Find a mistake that makes the browser skip a line of CSS',
  ] },
  ch07: { needs: ['ch06'], can: [
    'Select elements by type, class and id, and group selectors',
    'Decide when to use a class and when an id',
    'Name classes by their meaning and use them again on other elements',
  ] },
  ch08: { needs: ['ch07'], can: [
    'Write a colour as a name, hex, `rgb()` or `hsl()`, also half transparent',
    'Choose between `px`, `%`, `rem`, `em`, `ch` and viewport units for a given job',
    'Explain why a fixed width breaks a page on a phone, and repair it with `max-width`',
  ] },
  ch09: { needs: ['ch08'], can: [
    'Write a font stack that ends with a generic family',
    'Set a size, line height and line length that are comfortable to read',
    'Stop long words and links from pushing out of a narrow screen',
  ] },
  ch10: { needs: ['ch08'], can: [
    'Name the four parts of the box and calculate how wide a box really is',
    'Explain what `box-sizing: border-box` changes',
    'Choose between padding and margin, and predict when margins collapse',
  ] },
  ch11: { needs: ['ch10'], can: [
    'Make every image fit its box with one rule',
    'Style a box with a background, gradient, border, round corners and shadow',
    'Decide whether a picture is content (`img`) or decoration (background)',
  ] },
  js01: { needs: ['ch02', 'ch07'], can: [
    'Add a script to a page and write messages to the console',
    'Find an element with `querySelector` and change its text or class',
    'Read an error message in the console and find the line it speaks of',
  ] },
  js02: { needs: ['js01'], can: [
    'Tell strings, numbers and booleans apart',
    'Choose between `const` and `let`',
    'Predict what `+` does with text and with numbers, and convert with `Number()`',
    'Build a text from values with a template string',
  ] },
  js03: { needs: ['js02'], can: [
    'Write a decision with `if`, `else if` and `else`, and join conditions',
    'Read items of an array by index, and say how many there are',
    'Go through an array with `for…of` and build a list on the page from it',
  ] },
  js04: { needs: ['js03'], can: [
    'Write a function with parameters and a return value, and call it',
    'Explain the difference between a function and a call of it',
    'Rewrite a small function as an arrow function',
  ] },
  js05: { needs: ['js04'], can: [
    'Run code when somebody clicks or types',
    'Remember a value between two clicks',
    'Build a phone menu button and keep `aria-expanded` right',
  ] },
  p1: { needs: ['ch05', 'ch11', 'js05'], can: [
    'Build a complete one-page site from an empty file, with HTML, CSS and JavaScript in their own files',
    'Lay out a page for the phone first and adapt it to wider screens',
    'Check every step at three widths',
  ] },
  git01: { needs: ['p1'], can: [
    'Record your work in commits, with messages that help you later',
    'Say where a change is: in the folder, in the staging area or in the history',
    'See what you changed since the last commit, and bring a file back',
  ] },
  git02: { needs: ['git01'], can: [
    'Say what a commit holds, and why its id changes with its content',
    'Name a commit with its id, with `HEAD` or with `HEAD~2`',
    'Open an old commit, compare two versions, and find the commit that changed a line',
  ] },
  git03: { needs: ['git02'], can: [
    'Say how far a mistake got, and choose the way back that fits',
    'Repair the last commit, and explain why only you may have it',
    'Take back an older commit and keep everything that came after it',
  ] },
  git04: { needs: ['git03'], can: [
    'Decide which files belong in a repository and which do not',
    'Write a `.gitignore` with names, folders, endings and exceptions',
    'Make Git stop following a file, and act in the right order when a password was committed',
  ] },
  git05: { needs: ['git02'], can: [
    'Say what a branch is, and why it costs almost nothing',
    'Work on an idea next to a good `main`, and go from one to the other',
    'Bring a branch into `main`, and tell a fast-forward from a merge commit',
    'Get to another branch without losing work that is not committed',
  ] },
  git06: { needs: ['git05'], can: [
    'Say which changes Git joins alone and when it asks you',
    'Read the marker lines and write the line that is right',
    'Finish a merge with a conflict, or stop it and go back',
    'Explain why a merge without a conflict can still break a page',
  ] },
  git07: { needs: ['git04', 'git05'], can: [
    'Connect a folder with GitHub, and send and get commits',
    'Explain the difference between `main` and `origin/main`, and between fetch and pull',
    'Answer a refused push without destroying the work of others',
    'Publish a page with GitHub Pages, with a README that says what it is',
  ] },
  sql01: { needs: ['ch02'], can: [
    'Say what goes wrong when two people share one text file, and what a DBMS does about it',
    'Name the table, the rows and the columns of a small database',
    'Choose columns from a table with `SELECT … FROM`',
    'Find a misspelled name or a missing comma in a query',
  ] },
  sql02: { needs: ['sql01'], can: [
    'Find rows with `WHERE`, and join conditions with `AND` and `OR`',
    'Sort a result with `ORDER BY` and keep the first rows with `LIMIT`',
    'Add, change and delete rows with `INSERT`, `UPDATE` and `DELETE`',
    'Check a condition with `SELECT` before you change data with it',
  ] },

  /* ---------- Level 2 ---------- */
  ch12: { needs: ['ch05'], can: [
    'Decide whether content belongs in a table',
    'Build a table with a caption, row and column headings, and cells that span',
    'Keep a wide table usable on a phone',
  ] },
  ch13: { needs: ['ch05'], can: [
    'Build a form that sends its answers, with a name for every field',
    'Connect every field with a label, and explain why a placeholder is not enough',
    'Say which button sends a form and which does not',
  ] },
  ch14: { needs: ['ch13'], can: [
    'Choose the input type that fits an answer and opens the right phone keyboard',
    'Group radio buttons and checkboxes under one question',
    'Add the checks of the browser, and explain why the server must check again',
  ] },
  ch15: { needs: ['ch04'], can: [
    'Add a picture with a caption, a video with subtitles, and sound',
    'Embed another page with a title, and load it only when needed',
    'Keep media in shape inside a phone screen',
  ] },
  ch16: { needs: ['ch07'], can: [
    'Calculate the specificity of a selector in three columns',
    'Predict which of two rules wins, and say why',
    'Repair a rule that loses without using `!important`',
  ] },
  ch17: { needs: ['ch16'], can: [
    'Say which common properties are inherited and which are not',
    'Explain why links and form fields do not take the text style of the page, and change it',
    'Use `inherit` and `currentColor` where they save a rule',
  ] },
  ch18: { needs: ['ch07'], can: [
    'Select descendants, direct children and siblings',
    'Select elements by an attribute, or by the start, end or a part of its value',
    'Read a long selector from right to left',
  ] },
  ch19: { needs: ['ch18'], can: [
    'Style hover, focus, checked and invalid states',
    'Select items by their place in a list with `:nth-child()`',
    'Add decoration with `::before` and `::after`, and say what must not go there',
  ] },
  ch20: { needs: ['ch10'], can: [
    'Predict how block, inline and inline-block boxes sit next to each other',
    'Centre a text, a box and the content of a box',
    'Find the box that makes a page scroll sideways, and repair it',
  ] },
  ch21: { needs: ['ch20'], can: [
    'Choose between relative, absolute, fixed and sticky for a given job',
    'Place a badge in the corner of a card',
    'Explain which box covers which, and control it with `z-index`',
  ] },
  ch22: { needs: ['ch20'], can: [
    'Lay out items in a row or a column with Flexbox',
    'Line items up along the main axis and across it',
    'Turn a column into a row on wider screens',
  ] },
  ch23: { needs: ['ch22'], can: [
    'Read and write `flex: grow shrink basis`',
    'Build a row that wraps by itself, without a media query',
    'Push one item to the end, and stop long text from breaking a row',
  ] },
  ch24: { needs: ['ch22'], can: [
    'Divide a box into columns and rows with the `fr` unit',
    'Let an item cover several columns or the full width',
    'Start with one column on the phone and add columns later',
  ] },
  ch25: { needs: ['ch24'], can: [
    'Draw a page layout with named areas and rearrange it for wider screens',
    'Build a card grid that finds its number of columns by itself',
    'Choose between Flexbox and Grid, and give a reason',
  ] },
  ch26: { needs: ['ch02', 'ch08'], can: [
    'Say what makes a page responsive',
    'Explain the mobile first method and the difference between CSS pixels and device pixels',
    'Test a page from 320px to 1440px and at 200% zoom',
  ] },
  ch27: { needs: ['ch26'], can: [
    'Set limits with `min()`, `max()` and `clamp()`',
    'Write a wrapper that is fluid on a phone and limited on a desktop',
    'Explain why `100vw` can make a page scroll sideways',
  ] },
  ch28: { needs: ['ch26'], can: [
    'Write media queries for a minimum width and for a range',
    'Choose breakpoints from the content, not from devices',
    'Adapt a page to a mouse or a finger with `hover` and `pointer`',
  ] },
  ch29: { needs: ['ch09', 'ch27'], can: [
    'Set up a type scale in `rem` for small and large screens',
    'Write a heading size that grows smoothly and still follows zoom',
    'Keep lines at a comfortable length',
  ] },
  ch30: { needs: ['ch11', 'ch28'], can: [
    'Crop an image to a fixed shape without stretching it',
    'Offer several file sizes with `srcset` and `sizes`, and predict which one loads',
    'Show a different crop on small screens with `picture`',
  ] },
  ch31: { needs: ['ch22', 'ch28'], can: [
    'Choose a menu pattern from the number of links',
    'Build a menu that opens without JavaScript and becomes a row on wide screens',
    'Mark the current page, and make every link large enough for a thumb',
  ] },
  ch32: { needs: ['ch23', 'ch25'], can: [
    'Build the stack, sidebar, switcher, card grid and holy grail layouts',
    'Choose the recipe that fits a given design',
    'Explain how a layout can react to its space without a media query',
  ] },
  ch33: { needs: ['ch28'], can: [
    'Make a component adapt to the box it is in',
    'Choose between a media query and a container query',
    'Find out why a container query does nothing',
  ] },
  ch34: { needs: ['ch12', 'ch14', 'ch28'], can: [
    'Choose between a scrolling table and cards for a narrow screen',
    'Turn table rows into cards with labels',
    'Lay out a form with one column on phones and pairs of short fields on wide screens',
  ] },
  ch35: { needs: ['ch28'], can: [
    'Test a page at every width in a planned way',
    'Recognise the eight most common responsive bugs and repair them',
    'Check a page with the responsive checklist before you call it finished',
  ] },
  js06: { needs: ['js05'], can: [
    'Find all elements that match a selector, and search inside or above one element',
    'Read and change attributes and `data-*` values',
    'Build new HTML from data without `innerHTML`',
  ] },
  js07: { needs: ['js06'], can: [
    'Use the event object to find out what happened and where',
    'Handle many elements with one listener on their parent',
    'Stop a default action, and react to keys',
  ] },
  js08: { needs: ['js06'], can: [
    'Describe a thing as an object, and a list of things as an array of objects',
    'Filter, change, search and sort a list with array methods',
    'Draw a page from data with one `render` function',
  ] },
  js09: { needs: ['ch14', 'js07'], can: [
    'Check a form in JavaScript with the rules written in the HTML',
    'Show errors in words, next to the field, so that a screen reader finds them',
    'Explain why the form must also work without your script',
  ] },
  js10: { needs: ['js07'], can: [
    'Choose between `details`, `popover` and `dialog` before writing a script',
    'Build tabs that work with a mouse, a finger and the keyboard',
    'Move the focus into what opens, and back when it closes',
  ] },
  js11: { needs: ['ch28', 'js07'], can: [
    'Decide whether a job belongs to CSS or to JavaScript',
    'React to a media query in a script',
    'Find out when an element comes into view or changes its size',
  ] },
  js12: { needs: ['js08'], can: [
    'Save a choice in the browser and read it at the next visit',
    'Turn objects into JSON and back, with a default for the first visit',
    'Say what must never be saved in the browser',
  ] },
  git08: { needs: ['git06', 'git07'], can: [
    'Bring a change from an issue to a merged pull request',
    'Read the change of somebody else, and write comments that help',
    'Solve a conflict with `main` in your own branch',
    'Propose a change to a project that is not yours, from a fork',
  ] },
  p2: { needs: ['ch32', 'ch34', 'js09', 'js10'], can: [
    'Build a complete website for a small business in nine steps',
    'Combine layouts that need no media query with a few breakpoints',
    'Improve the menu, show photos in a dialog and check the booking form with JavaScript',
  ] },
  sql03: { needs: ['sql02'], can: [
    'Create a table with a type for every column',
    'Add rules that refuse wrong data: `NOT NULL`, `UNIQUE`, `CHECK`',
    'Choose a primary key, and explain what `NULL` means',
  ] },
  sql04: { needs: ['sql03'], can: [
    'Count, add up and average the rows of a table',
    'Work out one result per group with `GROUP BY`',
    'Choose between `WHERE` and `HAVING`',
  ] },
  sql05: { needs: ['sql04'], can: [
    'Split a table that repeats facts into tables that point to each other',
    'Connect tables with a primary key and a foreign key',
    'Read from several tables with `JOIN` and `LEFT JOIN`',
  ] },

  /* ---------- Level 3 ---------- */
  ch36: { needs: ['ch19'], can: [
    'Write a transition with a property, a time and an easing',
    'Move, turn and scale a box without changing the layout around it',
    'Choose properties that the browser can animate smoothly',
  ] },
  ch37: { needs: ['ch36'], can: [
    'Write an animation with `@keyframes` and control its delay, repeats and end state',
    'Decide whether a movement needs a transition or an animation',
    'Turn off large movements for people who ask for less motion',
  ] },
  ch38: { needs: ['ch17'], can: [
    'Declare values as custom properties and use them with a fallback',
    'Change a whole theme or spacing scale in one place',
    'Build variants of a component by changing only its variables',
  ] },
  ch39: { needs: ['ch16', 'ch19'], can: [
    'Select an element by what it contains with `:has()`',
    'Write nested rules that stay easy to read',
    'Put rules into layers, and predict which layer wins',
  ] },
  ch40: { needs: ['ch28', 'ch38'], can: [
    'Add a dark mode that follows the system',
    'Adapt a page to less motion, more contrast and larger text',
    'Write styles for printing',
  ] },
  ch41: { needs: ['ch05', 'ch13'], can: [
    'Say which role, name and state a screen reader gets for an element',
    'Give every control a name, and repair one that has none',
    'Decide when ARIA helps and when the right element is better',
  ] },
  ch42: { needs: ['ch19', 'ch41'], can: [
    'Check the contrast of text and controls against the WCAG numbers',
    'Give information in more than colour alone',
    'Hide content in the right way: from everyone, from the eyes, or from screen readers',
  ] },
  ch43: { needs: ['ch02'], can: [
    'Write a title and description that work in search results',
    'Add the tags that build a preview when a link is shared',
    'Explain what a canonical link and `noindex` do',
  ] },
  ch44: { needs: ['ch16', 'ch38'], can: [
    'Order a stylesheet from general to specific',
    'Name components with a system such as BEM',
    'Find the cause of a CSS bug step by step with DevTools',
  ] },
  js21: { needs: ['js03'], can: [
    'Write a classic `for` loop and a `while` loop that ends',
    'Predict the output of loops with `break`, `continue` and `return`',
    'Choose the loop that fits a job, and find off-by-one mistakes',
  ] },
  js22: { needs: ['js08'], can: [
    'Predict whether a change through one name is seen through another',
    'Explain what `const` protects and what it does not',
    'Copy arrays and objects at one level or completely',
  ] },
  js23: { needs: ['js04', 'js22'], can: [
    'Say where a name is searched, and in which order',
    'Explain a closure in your own words, and point at the variables it keeps',
    'Predict what two counters made by the same function show',
  ] },
  js24: { needs: ['js21', 'js23'], can: [
    'Keep data private with functions',
    'Write `once`, `remember` and `debounce` yourself',
    'Find and repair a function that works with an old value',
  ] },
  js25: { needs: ['js22', 'js23'], can: [
    'Write methods, getters and setters in an object',
    'Predict the value of `this` in a call',
    'Keep `this` when a method is handed over, for example to a listener',
  ] },
  js26: { needs: ['js25'], can: [
    'Write a class with a constructor, fields and methods, and make instances of it',
    'Protect data with private fields',
    'Decide between a class and plain objects',
  ] },
  js27: { needs: ['js26'], can: [
    'Build a class on another one with `extends` and `super`',
    'Follow the prototype chain to say where a method is found',
    'Choose between inheritance and composition, and give a reason',
  ] },
  js13: { needs: ['js08'], can: [
    'Split a script into modules with `import` and `export`',
    'Explain why modules need a server',
    'Rewrite a long function as small ones with clear names',
  ] },
  js14: { needs: ['js08', 'js13'], can: [
    'Load JSON with `fetch`, `async` and `await`',
    'Handle a failed request and an error status',
    'Show the four states of a request: loading, error, empty and done',
  ] },
  js15: { needs: ['js14'], can: [
    'Combine a search, filters and a sort order over one list',
    'Keep all choices in one state object and draw the page from it',
    'Announce the number of results to a screen reader',
  ] },
  js16: { needs: ['js13', 'js07'], can: [
    'Choose how and when a script is loaded',
    'Limit work that would run on every key',
    'Measure the speed of a page before and after a change',
  ] },
  js17: { needs: ['js10', 'ch41'], can: [
    'Announce a change with a live region',
    'Move the focus when content opens, closes or disappears',
    'Build a group of controls with one Tab stop and arrow keys',
  ] },
  js18: { needs: ['js13'], can: [
    'Find the cause of a bug with a fixed method instead of guessing',
    'Stop a program at a breakpoint and read its values',
    'Write a first test that compares a result with what it should be',
  ] },
  git09: { needs: ['git05', 'git08'], can: [
    'Get back commits and branches that seem to be lost',
    'Choose between reset, revert and restore, and say what each one does to your files',
    'Tidy a branch before a review, and say when that is forbidden',
    'Find the commit that broke something with `git bisect`',
  ] },
  js19: { needs: ['js09'], can: [
    'Decide when to check a field: while typing, on leaving it, or on Send',
    'Write rules between fields with `setCustomValidity()`',
    'Build an error summary with links to the fields',
  ] },
  js20: { needs: ['js14', 'js19'], can: [
    'Describe the rules of a form as data and check them with one function',
    'Check a value on a server and cancel old requests',
    'Build a form in steps that accepts the names and phone numbers of real people',
  ] },
  ts01: { needs: ['js08'], can: [
    'Say what TypeScript adds to JavaScript, and what is left when the page runs',
    'Read a type error: what was found, what was expected, and where',
    'Explain why data from outside must still be checked',
  ] },
  ts02: { needs: ['ts01'], can: [
    'Write types for parameters, return values and lists',
    'Limit a value to a few choices with a union',
    'Replace `any` with a safer type',
  ] },
  ts03: { needs: ['ts02'], can: [
    'Describe the shape of data with `type` or `interface`',
    'Mark properties as optional or readonly',
    'Explain why a type on JSON is only a promise',
  ] },
  ts04: { needs: ['ts03'], can: [
    'Narrow a value with a check, so that TypeScript accepts the code',
    'Use `?.` and `??` for values that may be missing',
    'Describe states with a discriminated union',
  ] },
  ts05: { needs: ['ts04', 'js14'], can: [
    'Write a function that works for many types with a type parameter',
    'Give types to `fetch`, events and elements',
    'Build new types with Partial, Pick, Omit and Record',
  ] },
  ts06: { needs: ['ts05', 'js13'], can: [
    'Set up a TypeScript project with a strict `tsconfig.json`',
    'Share types between modules, and add types for a library',
    'Move a JavaScript project to TypeScript one file at a time',
  ] },
  p3: { needs: ['ch38', 'ch40', 'ch42', 'js11', 'js12'], can: [
    'Build a responsive and accessible landing page from an empty file',
    'Use design tokens for light, dark and component variants',
    'Add a theme button that remembers the choice',
  ] },
  sql06: { needs: ['js14', 'sql05'], can: [
    'Open a database from JavaScript and show the result of a query on a page',
    'Pass values to a query with parameters',
    'Demonstrate an SQL injection, and close the hole',
  ] },
  sql07: { needs: ['sql06', 'js12'], can: [
    'Save a database in the browser and open it again',
    'Compare `localStorage` and IndexedDB for saving data',
    'Change the tables of a saved database without losing its data',
  ] },
  p4: { needs: ['js15', 'js17', 'ts06', 'p3'], can: [
    'Build an app with search, filters and saved favourites from JSON data',
    'Make it useful without a connection, and say when the data is old',
    'Move the finished app to TypeScript',
  ] },

  /* ---------- Level 4 ---------- */
  nd01: { needs: ['js04', 'js13'], can: [
    'Run a JavaScript file in the terminal and give it arguments',
    'Say what Node.js has that a browser does not, and the other way round',
    'Run tests in the terminal and read their result',
  ] },
  nd02: { needs: ['nd01'], can: [
    'Split a program into modules and use the modules of Node.js',
    'Describe a project in `package.json` and run its scripts',
    'Install a package and explain what `^1.4.0` allows',
  ] },
  nd03: { needs: ['nd02', 'js12'], can: [
    'Read, write and extend files, also in new folders',
    'Keep data in a JSON file that outlives the program',
    'Handle the errors you expect and let the others through',
  ] },
  nd04: { needs: ['nd02', 'js14'], can: [
    'Name the parts of a request and a response',
    'Write a server that answers different paths',
    'Send the right status code and content type',
  ] },
  nd05: { needs: ['nd04'], can: [
    'Design the paths and methods of a REST API',
    'Choose the status code for success and for every kind of failure',
    'Read a JSON body, check every field, and answer with clear errors',
  ] },
  nd06: { needs: ['nd05', 'js14'], can: [
    'Connect a page to your own API and show every state',
    'Explain what CORS allows, and set it up on the server',
    'Show the errors of the server next to the fields',
  ] },
  nd07: { needs: ['nd06'], can: [
    'Test an API with real requests on a free port',
    'Read settings from the environment and keep them out of Git',
    'Stop a server cleanly',
  ] },
  sql08: { needs: ['nd07', 'sql06'], can: [
    'Answer the requests of a REST API from an SQLite database',
    'Keep the SQL in one module, with parameters for every value',
    'Test an API with a fresh database for every test',
  ] },
  sql09: { needs: ['sql08'], can: [
    'Explain how two requests can sell the same seat',
    'Protect several changes with a transaction: `BEGIN`, `COMMIT`, `ROLLBACK`',
    'Handle a database that is locked by another connection',
  ] },
  p5: { needs: ['nd07', 'p4'], can: [
    'Build a REST API with routes, bookings and saved data',
    'Check every booking and answer each failure with the right status',
    'Serve the page and the API from one server, covered by tests',
  ] },
  sh01: { needs: ['ch44', 'js18', 'js14'], can: [
    'Find out why a CSS rule loses with the Styles panel',
    'Stop a script and follow it step by step',
    'Read a request in the Network panel, and test a slow or broken network',
  ] },
  sh02: { needs: ['git08', 'nd07'], can: [
    'Say what belongs in the repository of a server and what stays out',
    'Let GitHub run your tests at every pull request',
    'Protect `main` with rules, and give a version its number',
    'Bring the old version back when a release is bad',
  ] },
  sh03: { needs: ['nd05', 'js06'], can: [
    'Explain how a cross-site scripting attack works, and close the hole',
    'Check and limit everything that a server receives',
    'Keep secrets out of the page, the code and Git',
  ] },
  sh04: { needs: ['nd07', 'sh02'], can: [
    'Publish a static site on GitHub Pages, with paths that work there',
    'Prepare a Node.js server for a host: port, health check and clean stop',
    'Test a live site on a real phone',
  ] },
  p6: { needs: ['p5', 'sh03', 'sh04'], can: [
    'Put an app into Git without secrets',
    'Find and close its security holes',
    'Make it ready for a host, and put it online',
  ] },

  /* ---------- Level 5 ---------- */
  net01: { needs: ['js14'], can: [
    'Put the steps between a tap and a page in order: DNS, TCP, TLS, HTTP, drawing',
    'Tell bandwidth from latency, and say which one slows a small page',
    'Read the timing of a request in DevTools',
  ] },
  net02: { needs: ['net01'], can: [
    'Name the four layers of TCP/IP and the job of each',
    'Follow a packet through encapsulation and back',
    'Say which addresses change on the way and which stay',
    'Compare the TCP/IP model with the seven layers of OSI',
  ] },
  net03: { needs: ['net02'], can: [
    'Split an IPv4 address into network and host with a prefix',
    'Write an IPv6 address in its short form',
    'Name the four numbers that make a connection different from every other one',
    'Explain how traceroute finds the routers on the way',
  ] },
  net09: { needs: ['net03'], can: [
    'Follow a DNS question from the root to the answer',
    'Choose the right record type for an address, another name or mail',
    'Work out how long an old answer can live, and plan a move with the TTL',
    'Say who can read your DNS questions, and what DoH and DNSSEC change',
  ] },
  net04: { needs: ['net02'], can: [
    'Read the fields of a TCP header from its bytes',
    'Calculate the sequence and acknowledgment numbers of the handshake',
    'Calculate the internet checksum',
  ] },
  net05: { needs: ['net04'], can: [
    'Follow a connection from SYN to TIME-WAIT',
    'Explain how TCP notices and repairs a lost segment',
    'Tell flow control from congestion control, and read a graph of cwnd',
    'Calculate the highest throughput from window and round-trip time',
  ] },
  net06: { needs: ['net05'], can: [
    'Say what UDP leaves out, and when that is an advantage',
    'Explain head-of-line blocking, and how QUIC avoids it',
    'Compare the round trips of TCP with TLS and of QUIC',
  ] },
  net07: { needs: ['net05'], can: [
    'Name the three promises of TLS, and what the padlock does not promise',
    'Follow the TLS 1.3 handshake and say what is encrypted from where on',
    'Explain how a browser checks a certificate',
  ] },
  net08: { needs: ['net06', 'net07', 'nd04'], can: [
    'Write an HTTP/1.1 request by hand and find the end of the answer',
    'Compare HTTP/1.1, HTTP/2 and HTTP/3',
    'Choose cache headers for a page and for its files',
  ] },
  p7: { needs: ['net08', 'nd02'], can: [
    'Measure where the time of a page load goes',
    'Write a tool that times DNS, TCP, TLS and HTTP',
    'Write a chat over raw TCP, with a rule for the end of a message',
  ] },
  sql10: { needs: ['sql05'], can: [
    'Read the first bytes of a database file',
    'Follow a search through the pages of an index',
    'Compare the plans of a query with and without an index',
  ] },
  git10: { needs: ['git05', 'git09'], can: [
    'Follow the way from HEAD to the content of a file, by hand',
    'Explain why the same content is stored only once, and why a branch costs nothing',
    'Say why an old commit cannot be changed without new ids',
    'Find a text that was added but never committed',
  ] },

  /* ---------- Level 6 ---------- */
  ai01: { needs: ['ch01'], can: [
    'Explain how a language model writes a text, token by token',
    'Say why a model can be wrong and still sound sure',
    'Decide what belongs in the context window',
  ] },
  ai02: { needs: ['ai01'], can: [
    'Write a prompt with a goal, context, examples and a form for the answer',
    'Improve a prompt by looking at its answers',
    'Say what must never go into a prompt',
  ] },
  ai03: { needs: ['ai02', 'js14'], can: [
    'Write a one-page spec for a small web page',
    'Describe a design in words that can be measured',
    'Build a page with AI in small steps, and check each one',
  ] },
  ai04: { needs: ['ai03', 'js18', 'sh03'], can: [
    'Review code you did not write, with a list of the usual problems',
    'Test it with values from the spec, on both sides of every limit',
    'Use AI honestly in your studies and at work',
  ] },
  ai05: { needs: ['ai04', 'git05'], can: [
    'Describe the loop of a coding agent',
    'Decide what an agent may do without asking',
    'Write a short CLAUDE.md with what the code does not show',
  ] },
  ai06: { needs: ['ai05', 'nd07'], can: [
    'Lead a feature from the spec to a merged branch with an agent',
    'Write tests that fail before the feature exists',
    'Review every changed line, and ask for evidence',
  ] },
  ai07: { needs: ['ai02', 'nd06'], can: [
    'Send a request to the Claude API from your own server',
    'Handle errors, long answers and streams',
    'Estimate what a feature costs, and explain why the key stays on the server',
  ] },
  ai08: { needs: ['ai07', 'sh03'], can: [
    'Explain prompt injection, and protect a feature with several layers',
    'Ask for an answer in a fixed form, and check its content',
    'Write evals for something that never answers twice in the same way',
  ] },
  sql11: { needs: ['ai08', 'sql08'], can: [
    'Let a model write a query from a question and the names of the tables',
    'Limit what the generated SQL can read and do',
    'Measure how often the answers are right',
  ] },
  p8: { needs: ['ai08', 'p6'], can: [
    'Add an assistant to an app, from the first request to a finished feature',
    'Take the facts from your own data, not from the model',
    'Decide what the visitor sees when the model is wrong, tricked or away',
  ] },

  /* ---------- Level 7 ---------- */
  db01: { needs: ['sql05'], can: [
    'Name the seven problems of keeping data in files, with an example for each',
    'Explain why locks and rights of the operating system are not enough',
    'Say what external, logical and physical level mean',
    'Keep an old program working with a view after the tables have changed',
  ] },
  db02: { needs: ['db01'], can: [
    'Find entities, attributes and relationships in a description, and draw them',
    'Decide between 1:1, 1:N and N:M, and between total and partial participation',
    'Recognise a weak entity and its partial key',
    'Explain when a relationship must become an entity',
  ] },
  db03: { needs: ['db02'], can: [
    'Turn an interview with a client into an ER diagram',
    'Model kinds of things as subclasses, disjoint or overlapping, total or partial',
    'Find fan traps, chasm traps and facts that are said twice',
    'Read the same diagram in Chen’s notation, with crow’s feet and in UML',
  ] },
  db04: { needs: ['db03'], can: [
    'Explain what a relation is, and where SQL differs from it',
    'Tell superkeys, candidate keys, primary keys and foreign keys apart',
    'Choose what happens to other rows when a row is deleted',
  ] },
  db24: { needs: ['db04'], can: [
    'Translate every part of an ER diagram into tables',
    'Read an ER diagram out of existing tables',
    'List what the diagram says and the tables do not check',
  ] },
  db05: { needs: ['db24'], can: [
    'Write queries with selection, projection, join, set operations and division',
    'Draw a query as a tree of operators',
    'Turn SQL into relational algebra, and back',
  ] },
  db06: { needs: ['db05', 'sql05'], can: [
    'Predict the result of conditions with `NULL`',
    'Say in which order the parts of a query take effect',
    'Decide whether a condition belongs into `ON` or into `WHERE`',
  ] },
  db25: { needs: ['db06'], can: [
    'Write subqueries, also correlated ones',
    'Ask for “without” with `NOT EXISTS`, and explain why `NOT IN` can fail',
    'Express “for all” in SQL',
  ] },
  db07: { needs: ['db25'], can: [
    'Walk through a tree of rows with a recursive `WITH`',
    'Calculate ranks and running totals with window functions',
    'Filter by a rank, although `WHERE` comes too early',
  ] },
  db26: { needs: ['db07'], can: [
    'Create a view, and say when the database can write through it',
    'Compare a view with a materialised view',
    'Write a trigger for a rule that no constraint can express',
  ] },
  db08: { needs: ['db04'], can: [
    'Read functional dependencies from the rules of a client',
    'Calculate the closure of a set of attributes',
    'Find all candidate keys of a relation, and a minimal cover',
  ] },
  db09: { needs: ['db08'], can: [
    'Show insert, update and delete anomalies in a table',
    'Test whether a relation is in 1NF, 2NF or 3NF',
    'Split a relation until it is in 3NF',
  ] },
  db10: { needs: ['db09'], can: [
    'Test a relation for BCNF, and decompose it',
    'Prove that a decomposition loses nothing',
    'Build a 3NF design with the synthesis algorithm',
  ] },
  db11: { needs: ['db10'], can: [
    'Recognise a multivalued dependency, and bring a relation into 4NF',
    'Decide when it is right to repeat data on purpose',
    'Explain what a denormalised table costs at every change',
  ] },
  db12: { needs: ['db11', 'db26', 'db24'], can: [
    'Lead a design from the requirements to finished tables',
    'Choose constraints and indexes for real questions',
    'Write a plan of who may read and change what',
  ] },
  db27: { needs: ['db12', 'sql06'], can: [
    'Give roles exactly the rights that they need, with `GRANT` and `REVOKE`',
    'Hide columns and rows from a role',
    'Explain what a stolen password or an SQL injection can still do',
  ] },
  p9: { needs: ['db27'], can: [
    'Design a database for a client from a description in words',
    'Justify every table with dependencies and normal forms',
    'Deliver a schema that passes the tests of the client',
  ] },
  db13: { needs: ['db01', 'sql10'], can: [
    'Explain why a database reads pages and not rows',
    'Describe how a slotted page keeps rows of different length',
    'Compare replacement policies of a buffer pool on a list of accesses',
  ] },
  db14: { needs: ['db13'], can: [
    'Insert into a B+ tree and delete from it, with splits and merges',
    'Decide between a B+ tree and a hash index',
    'Choose the order of the columns of a composite index',
  ] },
  db15: { needs: ['db14', 'db05'], can: [
    'Calculate the cost of three join algorithms in pages',
    'Sort more rows than fit into memory',
    'Read a query plan as a tree of operators',
  ] },
  db16: { needs: ['db15'], can: [
    'Rewrite a query into a cheaper one with the same result',
    'Estimate how many rows a condition leaves',
    'Explain why an optimizer can be wrong',
  ] },
  db17: { needs: ['sql09', 'db01'], can: [
    'Explain the four letters of ACID with an example each',
    'Test a schedule for conflict serialisability with a precedence graph',
    'Recognise schedules that cannot be recovered',
  ] },
  db18: { needs: ['db17'], can: [
    'Show how two-phase locking makes schedules serialisable',
    'Find a deadlock in a waits-for graph, and end it',
    'Choose between locks on rows and on tables',
  ] },
  db19: { needs: ['db18'], can: [
    'Say which version of a row a transaction sees',
    'Name the anomalies that each isolation level of SQL allows',
    'Recognise write skew, and prevent it',
  ] },
  db20: { needs: ['db17', 'db13'], can: [
    'Explain why the log is written before the data',
    'Repair a database after a crash with redo and undo, step by step',
    'Say what a checkpoint is good for',
    'Explain how shadow paging works, and why most databases prefer a log',
  ] },
  db21: { needs: ['db20', 'db19'], can: [
    'Compare copies that are updated at once with copies that are updated later',
    'Divide a table over several computers, and say which questions become expensive',
    'Explain why consistent hashing moves so few rows',
  ] },
  db28: { needs: ['db21'], can: [
    'Follow a two-phase commit, also when something fails',
    'Calculate with quorums and majorities',
    'Explain what the CAP theorem says, and what it does not',
  ] },
  db22: { needs: ['db28'], can: [
    'Describe four families of NoSQL databases, and a good use for each',
    'Model data as documents, and query them in the way of MongoDB',
    'Decide between embedding and referencing',
  ] },
  db23: { needs: ['db16', 'db26'], can: [
    'Tell the work of a shop from the work of an analyst (OLTP and OLAP)',
    'Design a star schema with a fact table and dimensions',
    'Explain why analysts store data by column',
  ] },
  p10: { needs: ['db20', 'db14', 'nd03'], can: [
    'Store rows in pages of a file with Node.js',
    'Find them again with a B+ tree',
    'Bring the file back to a correct state after a crash',
  ] },
  p11: { needs: ['p4', 'p6', 'p9'], can: [
    'Turn a client’s words into a design, tables and a list of rules',
    'Build a store, an API and a page that work together and can be changed one by one',
    'Sell the last seat once, also when two people press at the same moment',
    'Hand over an app that a stranger can use on a phone, without your help',
  ] },
};

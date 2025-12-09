# Interactivity Modules Lab

A tiny HTML/CSS/JS playground for trying out interactive UI snippets without wiring a full app.

## Usage

- Open `index.html` in your browser.
- Pick a module card to mount it into the playground.
- Use the buttons in the hero to unmount the current module or clear the event log.

## Adding new modules

Edit `app.js` and push another entry into the `modules` array:

```js
modules.push({
  id: "my-module",
  title: "Friendly name",
  description: "What this module demonstrates.",
  mount: (host, log) => {
    // Build DOM nodes inside the host
    // Call log("something happened") to add to the event feed
    return () => {
      // Optional cleanup when unmounting
    };
  },
});
```

Reload the page and the new module will appear in the list.

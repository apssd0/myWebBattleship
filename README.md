# My Web Battleship

A simple one-player Battleship game built with plain HTML, CSS, and JavaScript.

The player plays against the computer. By default, the player places their ships manually one square at a time. The player can also use the **Auto Place Ships** button to place the fleet automatically.

## Project Files

- `index.html` - main web page
- `styles.css` - page layout and visual styling
- `script.js` - game logic
- `test.html` - browser test page
- `tests/` - browser-based JavaScript tests
- `.github/workflows/deploy.yml` - GitHub Actions deployment workflow
- `DEPLOYMENT.md` - deployment setup notes

## Run Locally

From Command Prompt:

```cmd
cd /d C:\Users\djtca\mycode\aps-sd\apssd0\myWebBattleship
start index.html
```

No server or build step is required.

## How To Play

1. Start a new game.
2. Place your ships on **Your Fleet** by clicking one square at a time.
3. Ships are placed in this order: `4, 3, 3, 2, 2`.
4. After all ship squares are placed, the enemy grid unlocks.
5. Click squares on **Enemy Waters** to attack.
6. The computer fires back after each player shot.
7. Sink all enemy ship cells to win.

## Auto Place Ships

Click **Auto Place Ships** to skip manual placement and start the battle immediately.

## Tests

Open this file in a browser:

```cmd
start test.html
```

You can also run syntax checks with Node.js:

```cmd
node --check script.js
node --check tests\script.test.js
```

## Deployment

Deployment is handled by GitHub Actions when changes are pushed to `trunk`.

See `DEPLOYMENT.md` for the required GitHub Secrets and server setup.
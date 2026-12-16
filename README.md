# Nirmiti

Nirmiti helps people in Maharashtra plan a home, compare materials, and prepare a supplier quote. The GitHub Pages deployment runs in demo mode; account features require the existing worker, database, and SMS configuration.

## Development

Install Node.js 24 and run `npm ci`, `npm run build`, then `npm start`. The local preview is at http://127.0.0.1:4173.

The build generates `build/site` for GitHub Pages and `build/worker` for the existing worker host. For the existing Python build entry point, run `python build.py` after installing dependencies; it copies the generated worker to `dist`.

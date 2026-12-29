# Pokemon Card Binder

A small, dependency-free localhost site for browsing `pokemon_card_order.csv` as a virtual two-page binder.

## Run it

On Windows, double-click `start.bat`. It starts the local server at <http://localhost:8765> and opens the binder in your browser. Keep the command window open while browsing; press `Ctrl+C` there to stop the server.

Alternatively, open PowerShell in this folder and run:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Then visit <http://localhost:8765>.

The site starts with 3 rows by 3 columns on each page. Change either setting to adjust the pockets per page. Page 1 is on the right side of the opening spread, like a physical binder; later spreads place even-numbered pages on the left and odd-numbered pages on the right. Cards fill each page left to right, row by row. Each pocket shows a sprite above the Pokémon name, with its pocket and page location directly below. Use the generation buttons beside the binder to jump to the first checklist entry in any generation; on smaller screens, the buttons move to a horizontal bar. Sprites load from the [PokeAPI sprite repository](https://github.com/PokeAPI/sprites) by National Pokédex number. Alternate forms use their own sprite when available, with the species sprite as a fallback. Internet access is needed for images; missing official artwork falls back to the standard sprite. Entries without an assigned Pokédex number show a placeholder. Use the spread buttons to flip through the binder, the page jump field to open the spread containing a specific page, or search by Pokémon/form name, Pokédex number, or card order.

The binder CSV includes a `Card order` column for the current checklist position and an `Original card order` column to preserve sprite mappings after entries are removed. Forms omitted after card review are listed in `pokemon_not_in_binder.csv`.

## Deploy to GitHub Pages

The included `.github/workflows/pages.yml` deploys the static site whenever a commit is pushed to `main`. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**. The workflow publishes the files in the repository root; no build step or package install is required.

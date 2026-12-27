# The glass workshop

Every window on ScriptureID is drawn here, in code: solid colours cut by lead, as SVG.

- `engine.py` cuts shapes into panes. `scenes.py`, `motifs.py`, `rooms.py`, `story.py`, `books.py` and `days.py` hold the pictures.
- `python3 bstory.py [name …]` draws to `out/`. Copy what you want to `public/glass/` (`name.svg`, and `name.a.svg`, which lights up when it appears).
- `soldier.py` and `figs.py` draw the windows with parts to press; their panes go to `components/figure-utils/*.json`.
- `lib/windows.ts` says which page and which book of the Bible owns which picture.

Needs Python 3 with shapely and numpy.

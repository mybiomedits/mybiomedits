# YazidLab

Class site at https://lab.yzd.my.id/. Static files, no build step: open `index.html` to preview.

- Edit `content.js` to change announcements, the tool list and the HMI list.
- Each tool is one page in `tools/`.
- `hmi-apds9960/` is a self-contained app for the HMI course. Do not edit it here, except in its `index.html`: the icon link and the `connect-src` address of the visitor counter in the head, and the site header, counter script and breadcrumb between the markers. Replace the whole folder to update it, then fill those in again. `.gitattributes` keeps its files byte for byte because it checks its firmware by SHA-256.
- `assets/physionet-index.js` and `assets/examples.js` are made by `tests/build_physionet.py` and `tests/build_examples.js`. Signals come from [PhysioNet](https://physionet.org); each entry names its database.
- `python3 tests/check_filters.py` compares the filters with SciPy and checks that the generated C and Python print identical output. It needs Node.js, gcc, NumPy and SciPy.
- `python3 tests/check_integer.py` checks that the integer filters give identical results in C, C++, Python and the page's preview (30 s).
- Every page has the visitor counter: through `assets/site.js`, or `assets/counter.js` on pages that do not load it. `python3 tests/check_counter.py` checks this.
- `node tests/check_trigger.js` checks the serial plotter's trigger.
- `favicon.ico` and `apple-touch-icon.png` are made from `assets/icon.svg`.

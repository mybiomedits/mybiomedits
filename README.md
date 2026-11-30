# YazidLab

Class site at https://lab.yzd.my.id/. Static files, no build step: open `index.html` to preview.

- Edit `content.js` to change announcements and the tool list.
- Each tool is one page in `tools/`.
- `assets/physionet-index.js` and `assets/examples.js` are made by `tests/build_physionet.py` and `tests/build_examples.js`. Signals come from [PhysioNet](https://physionet.org); each entry names its database.
- `python3 tests/check_filters.py` compares the filters with SciPy and checks that the generated C and Python print identical output. It needs Node.js, gcc, NumPy and SciPy.

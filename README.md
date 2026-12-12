# Amer Karim - Galvanometer Shunts

Converting a galvanometer into a working meter, as a page: the shunt that lets it read a current, the
multiplier that lets it read a voltage, the resistance of the meter each one makes, and the reading you get
with a fixed shunt in place.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## What it does

- **Galvanometer to ammeter**: from the full-scale current, the coil resistance and the current you want to
  read, it gives the full-scale voltage, the shunt (the coil's full-scale voltage over the current left
  over), the ammeter resistance as the shunt in parallel with the coil, and the range.
- **Galvanometer to voltmeter**: the multiplier in series (the voltage over the full-scale current, less the
  coil), the voltmeter resistance as coil plus multiplier, and the range.
- **The reading with a fixed shunt**: how far up the scale the needle goes for a given current, as a
  percentage, which is what makes the meter trustworthy.
- **The check**: the current still reaching the coil at full scale, which comes back as exactly the
  full-scale current, because that is what the shunt is sized for.
- Refusals: a required current that is not bigger than the full-scale current, a required voltage that is
  not bigger than the full-scale voltage, and a zero or negative current, resistance or range.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the shunt, the multiplier, the meter resistances and the reading, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/galvanometer.test.mjs` - the suite.

## License

MIT, Amer Karim.
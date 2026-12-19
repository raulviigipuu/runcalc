# RunCalc — Running Pace Calculator

A simple, mobile-friendly web tool to calculate your running pace or finish time. Supports kilometers and miles, with quick presets for Marathon, Half Marathon, 10k, and 5k distances.

## Features

- Toggle between **Find Pace** and **Find Finish Time** modes (with two-way value carryover)
- Choose distance in **km** or **miles**
- Quick distance presets: **Marathon**, **Half**, **10k**, **5k**
- Zero dependencies — plain HTML, CSS, and JavaScript

## Usage

Open `public/index.html` in a browser.

## Deployment

Before uploading a release, update local CSS, JavaScript, and favicon URLs with a
new cache-busting version and regenerate `upload_map.json`:

```sh
jbang update.java
deploy_ftp
```

## License

MIT License — see [LICENSE](LICENSE) for details.

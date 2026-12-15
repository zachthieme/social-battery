# Social Battery

A video game health meter for your social energy, on the BUSY Bar's front
display. Let the people around you know how much talking you have left.

## How to use

- Open the app: the meter starts full and drains to your level.
- Turn the wheel to raise or lower the level, one segment at a time.
- Press **OK** to recharge it to full.
- Press **Back** to leave.

The meter has eight segments. It turns from green through amber to red as
it runs down, and at the last segment it blinks. Your level is kept on the
BUSY Bar, so it is where you left it next time.

Works offline.

## Build

```sh
npm install
npm run build          # dist/io.github.zachthieme.social_battery.tgz
npm run app:install    # installs it on a BUSY Bar connected over USB
npm run app:run
```

## License

MIT, pixel art included.

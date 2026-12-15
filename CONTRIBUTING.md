# Contributing to Social Battery

## Build and run on a BUSY Bar

```sh
npm install
npm run build          # dist/io.github.zachthieme.socialbatt.tgz
npm run app:install    # installs it on a BUSY Bar connected over USB
npm run app:run
```

`app:install` and `app:run` look for a BUSY Bar at `10.0.4.20`, the
address it has over USB. Pass another one with `--addr`.

## Publishing to the BUSY Apps Catalog

The catalog entry is kept in `catalog/manifest.yml`. It is submitted as
`applications/io.github.zachthieme.socialbatt/manifest.yml` in a pull
request to [busy-app/busy-apps-catalog](https://github.com/busy-app/busy-apps-catalog),
following that repository's `CONTRIBUTING.md`.

For a release:

1. Raise `version` in `src/appmeta/manifest.json`.
2. Commit the release and push it.
3. Set `commit_sha` in `catalog/manifest.yml` to that commit's full ID,
   and write the `changelog` for the new version.
4. Open the pull request with the updated manifest.

The store page's description is this repository's `README.md`, read at
`commit_sha`, so keep it written for people using the app.

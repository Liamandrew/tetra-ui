---
name: nitro-ui
description: Find and read the NitroUI guides and SDK package docs when building features or configuring builds in a NitroUI app.
---

From the app root, locate the installed CLI package:

```sh
bun -e 'const manifest = require.resolve("nitro-ui-cli/package.json"); console.log(manifest)'
```

Read `package-docs.md` next to that manifest. It indexes the guides in `docs/` beside it and the SDK packages, including optional packages. Use the titles and descriptions in that index to match the requested feature to its documentation.

Before using a NitroUI API, read the guide that covers it. For package-level detail, read the relevant sections of the package's `README.md` next to its resolved manifest. For packages declared by the app, use `require.resolve("<package>/package.json")` from the app root. For packages provided through the SDK, use `createRequire(cliManifestPath)` from `node:module` to resolve them from the installed CLI, or anchor it at the manifest of the SDK package that declares the dependency.

For a package the app and SDK have not installed, use the versioned npm link in the index to read its README and check the installation and native setup it needs.

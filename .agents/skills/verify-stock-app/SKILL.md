---
name: verify-stock-app
description: Verify the Stock Angular app through real browser navigation and rendered market data. Use when asked to verify a change in the running app or reproduce a Pages routing or data-loading issue.
---

# Verify Stock in a browser

Run from the repository root. Inspect current routes and components before choosing checks. The baseline in specs/current-state.md may lag the implementation.

1. Start the app with the package manager and Node version in .nvmrc and package.json. Use the local development URL printed by the server. Reuse an existing server only after confirming it serves this workspace. Stop only the server you started.
2. Use an available browser control tool or an existing browser harness. Open the root URL and confirm it redirects to the Taiwan market page. Navigate through the menu to portfolio and DDM, then refresh a hash route. Visit an unknown route and confirm the app's 404 view.
3. For market changes, verify the table renders rows, codes retain leading zeros, missing prices display a dash, and Load More reveals additional rows when available. Inspect the browser network requests for assets/market/TWSE.json and TPEX.json and confirm successful JSON responses. Distinguish a data-loading error from an empty table.
4. For Pages changes, also inspect the production build with base href /stock/ when feasible. Check dist/stock/index.html and both data/ and assets/market/ JSON files. A local build does not establish that a remote deployment succeeded.

Report the URL, observed results, and any blocked checks. If browser control is unavailable, run applicable existing tests and report that browser behavior remains unverified. Do not publish or alter live Pages as part of verification.


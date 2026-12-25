# Repository Guidelines

## Project Structure & Module Organization

This is an Angular 21 application using TypeScript, RxJS, and PrimeNG. Application code lives in `src/app/`. Feature modules are organized under `portfolio/`, `query/`, and `calculator/`. Shared navigation and error components live in `share/`. Each feature defines its routes in a `*-routing.module.ts` file. Navigation labels and order come from route `data.display` and `data.sort`.

Keep component TypeScript, templates, styles, and `*.spec.ts` tests together. Environment settings live in `src/environments/`. Market data files in `data/` are copied into the build through `angular.json`. GitHub Actions workflows live in `.github/workflows/`.

## Build, Test, and Development Commands

Use Node.js 24 and Yarn Classic, as specified in `.nvmrc` and `package.json`.

- `yarn install --frozen-lockfile` installs the locked dependencies.
- `yarn start` serves the app at `http://localhost:4200/` with live reload.
- `yarn build` creates a production build in `dist/stock/`.
- `yarn watch` continuously builds the development configuration.
- `yarn test --watch=false --browsers=ChromeHeadless` runs the unit tests once.

## Coding Style & Naming Conventions

Follow `.editorconfig` with two-space indentation, UTF-8, and a final newline. Use single quotes in TypeScript and keep strict TypeScript and template checks enabled. Name files with kebab case, such as `data-management.component.ts`, and classes with PascalCase. Keep browser storage and HTTP access in injectable services where practical.

## Testing Guidelines

Use Jasmine with Karma. Place behavioral tests next to the code in `*.spec.ts` files. To run one spec, add `--include=src/app/portfolio/home/home.component.spec.ts` to the test command. Set `CHROME_BIN` if Chrome is not detected. No fixed coverage threshold is configured.

## Commit & Pull Request Guidelines

Recent commits commonly use `feat(scope): description` or `fix(scope): description`. Keep commits focused. In pull requests, summarize the change and verification results, link related issues when applicable, and include screenshots for visible UI changes. Check routing and navigation in the browser when changing menu entries.

## Configuration & Data

Keep environment-specific settings in the matching environment file. Avoid committing private browser storage values or credentials. Preserve existing localStorage data when testing changes to favorites.

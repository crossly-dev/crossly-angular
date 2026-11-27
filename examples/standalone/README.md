# @crossly/angular: standalone app

`main.ts` is a complete standalone Angular app. Drop it into a new project (`npx @angular/cli new shop`), replace
`src/main.ts`, then `npm install @crossly/angular` and `npx ng serve`.

- `provideCrossly({ pk })` sets the publishable key once.
- The catalog's projected `<p>` is the fallback, shown during SSR and until the elements register.
- Buy buttons are rendered for the first three available listings, from `(loaded)`.

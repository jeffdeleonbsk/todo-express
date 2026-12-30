  // .dependency-cruiser.cjs
  /** @type {import('dependency-cruiser').IConfiguration} */
  module.exports = {
    allowedSeverity: 'error',
    allowed: [
      // 1. Each module can import from itself
      {
        from: { path: '^src/modules/([^/]+)/' },
        to: { path: '^src/modules/$1/' },
      },
      // 2. Any module can import from shared and all of its subfolders
      {
        from: { path: '^src/modules/[^/]+/' },
        to: { path: '^src/modules/shared(/|$)' },
      },
      // Prisma repositories implement module repository contracts.
      {
        from: { path: '^src/prisma/' },
        to: {
          path: '^src/modules/(shared(/|$)|auth/auth-repository\\.ts$|todos/todo-repository\\.ts$|permissions/permissions-repository\\.ts$)',
        },
      },
      {
        from: {
          path: "^src/prisma/client\\.ts$",
        },
        to: {
          path: "^src/prisma/generated(/|$)",
        },
      },
      // 3. Keep shared (including its subfolders) self-contained
      {
        from: { path: '^src/modules/shared(/|$)' },
        to: { path: '^src/modules/shared(/|$)' },
      },
      // 4. Modules can use npm packages and Node built-ins, EXCEPT express
      {
        from: { path: '^src/modules/' },
        to: {
          dependencyTypes: ['npm', 'core'],
          pathNot: '^node_modules/(express|@types/express)(/|$)',
        },
      },
      // 5. Only src/app-builder.ts can access all modules in src/modules/
      {
        from: { path: '^src/app-builders/' },
        to: { path: '^src/modules/' },
      },
      // 6. Only src/app.ts can access src/app-builder.ts
      {
        from: { path: '^src/app\\.ts$' },
        to: { path: '^src/app-builders/' },
      },
      // 7. src/controllers/ and src/express-modules/ can access shared and all of its subfolders
      {
        from: { path: '^src/(controllers|express-modules)(/|$)' },
        to: { path: '^src/modules/shared(/|$)' },
      },
      // 8. Other files outside src/modules/ can import npm/core and non-module files,
      //    EXCEPT src/modules/ and src/app-builder.ts
      {
        from: { pathNot: '^src/modules/' },
        to: {
          dependencyTypes: ['npm', 'core'],
        },
      },
      {
        from: { pathNot: '^src/modules/' },
        to: {
          path: '^src/',
          pathNot: ['^src/modules/', '^src/app-builder\\.ts$'],
        },
      },
      {
        from: {
          path: "^src/modules/([^/]+)/tests/",
        },
        to: {
          path: [
            "^src/modules/$1/",
            "^src/modules/shared/",
            "^node_modules/(@jest/globals|jest|supertest)(/|$)",
          ],
        },
      },
    ],
    forbidden: [
      {
        name: 'no-circular',
        severity: 'error',
        from: {},
        to: { circular: true },
      },
      {
        name: 'no-orphans',
        severity: 'warn',
        from: {
          orphan: true,
          pathNot: ['\\.d\\.ts$', '^src/(app|server|index)\\.ts$'],
        },
        to: {},
      },
    ],
    options: {
      doNotFollow: { path: 'node_modules' },
      tsConfig: { fileName: 'tsconfig.json' },
      tsPreCompilationDeps: true,
      enhancedResolveOptions: {
        extensions: ['.ts', '.js', '.json'],
      },
    },
  };

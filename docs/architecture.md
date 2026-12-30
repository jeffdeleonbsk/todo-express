# Code and module architecture

This application uses small feature modules with explicit interfaces and dependency injection. The goal is to keep business rules independent from Express, Prisma, and other feature implementations so each module can be tested on its own.

## Application structure

```text
src/
  app.ts                         Express setup and startup
  app-builders/                  Application composition and dependency wiring
  controllers/                   HTTP request/response handling
  express-modules/               Express-specific middleware and validation
  modules/
    shared/                      Domain contracts, DTOs, and common utilities
    auth/                        Authentication logic, repository contract, tests
    todos/                       Todo logic, repository contract, tests
    permissions/                 Role and permission logic, repository contract, tests
  prisma/
    schema.prisma                Database schema
    repositories/                Prisma implementations of module repositories
    generated/                   Generated Prisma client (not hand-edited)
  resources/views/               EJS pages and partials
```

### Responsibilities and dependency direction

- **Controllers** translate HTTP input into service calls and translate results into views or redirects. They should not contain persistence rules.
- **Feature modules** own business rules. A module defines a repository contract and obtains its configured implementation through a setter/accessor pair.
- **`modules/shared`** contains contracts and types intended to be used across module boundaries, plus small shared utilities such as `DomainError`.
- **`src/prisma/repositories`** implements feature repository contracts using Prisma. A feature service does not import Prisma or its generated client.
- **App builders** are the composition root. They select production repositories, configure service instances, and connect cross-module dependencies. `buildApp()` calls the builders in startup order.
- **Tests** inject mock repositories and lightweight dependency stubs instead of starting Express or connecting to SQLite.

The normal dependency direction is:

```text
Express controller -> shared service contract -> feature service -> repository contract
                                                               ^            ^
                                                    app builder     Prisma/mock adapter
```

Keep cross-module collaboration behind a narrow interface. For example, the todo module uses a `UserLookup` contract instead of depending directly on the authentication repository or Prisma user model.

## Dependency Cruiser: monitoring and enforcing boundaries

The project uses [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) to inspect the import graph under `src/` and check it against the architecture rules in [`.dependency-cruiser.cjs`](../.dependency-cruiser.cjs). This makes dependency direction visible and catches accidental coupling as the codebase grows.

The current rules encode the intended boundaries:

- A feature module may import its own files and shared contracts, but not another feature module's implementation.
- Controllers and Express-specific code use shared module APIs rather than reaching into feature internals.
- App builders are allowed to compose modules and wire their dependencies.
- Prisma repositories may depend on their module repository contracts and shared types; generated Prisma client code is excluded from the architecture scan.
- Circular dependencies are errors. Orphan files are warnings, useful for identifying files that may not be connected to the application or its tests.

Run the check from the repository root:

```sh
npm run arch:check
```

The command exits unsuccessfully when an error-level rule is violated, so it can also be used in CI. When adding a module, follow the existing boundaries instead of adding cross-module imports. If the new module adds a legitimate architectural edge—such as a Prisma adapter importing its repository contract—update `.dependency-cruiser.cjs` narrowly to permit that edge, then run `npm run arch:check` to verify it. Avoid broad allow rules: they can hide the coupling this check is meant to prevent.

## Existing module example: todos

The todo service contract and DTOs live in [`src/modules/shared/todos.ts`](../src/modules/shared/todos.ts). The todo module defines its persistence port in [`src/modules/todos/todo-repository.ts`](../src/modules/todos/todo-repository.ts), and its business rules in [`src/modules/todos/todo-service.ts`](../src/modules/todos/todo-service.ts).

There are different adapters for different contexts:

- [`src/modules/todos/mock-todo-repo.ts`](../src/modules/todos/mock-todo-repo.ts) is used by module tests.
- [`src/prisma/repositories/todo-repository.ts`](../src/prisma/repositories/todo-repository.ts) is the SQLite/Prisma-backed adapter used by the app.
- [`src/app-builders/todos-builder.ts`](../src/app-builders/todos-builder.ts) wires the production adapter and supplies the user lookup dependency.
- [`src/modules/todos/tests/todo.test.ts`](../src/modules/todos/tests/todo.test.ts) injects the mock repository and a stub user lookup to exercise service behavior without a database.

## Adding a module

As an example, a `notes` module could expose a small service contract, own its rules and repository port, and then be wired to Prisma in production. The snippets below show the pattern; adapt DTOs and method names to the feature.

### 1. Publish the module API

Put types that controllers or other modules need in `src/modules/shared/notes.ts`:

```ts
export type Note = {
    id: string;
    ownerId: string;
    text: string;
};

export type CreateNote = Omit<Note, "id">;

export interface INoteService {
    create(input: CreateNote): Promise<Note>;
    getForOwner(ownerId: string): Promise<Note[]>;
}

export type NoteService = INoteService | null;

let noteServiceInstance: NoteService = null;

export const setNoteService = (service: NoteService): void => {
    noteServiceInstance = service;
};

export const noteService = (): NoteService => noteServiceInstance;
```

The shared file is the stable boundary. Consumers call the service API rather than importing another module's internal files.

### 2. Define the repository port and service

In `src/modules/notes/notes-repository.ts`, describe only the persistence operations the service needs, then provide a module-level setter and accessor like the existing auth/todo repository files.

In `src/modules/notes/notes-service.ts`, implement `INoteService` using that repository port. Keep validation and business decisions in this service. Throw `DomainError` for expected domain failures; let unexpected persistence errors surface rather than converting them into successful-looking defaults.

```ts
export const actualNoteService: INoteService = {
    create: async (input) => {
        const repository = noteRepo();
        if (!repository) {
            throw new Error("Notes repository is not configured.");
        }
        return repository.create(input);
    },
    getForOwner: async (ownerId) => {
        const repository = noteRepo();
        if (!repository) {
            throw new Error("Notes repository is not configured.");
        }
        return repository.getForOwner(ownerId);
    }
};
```

Implement adapters separately:

- `src/modules/notes/mock-notes-repo.ts` stores data in memory and exports a reset function for tests.
- `src/prisma/repositories/notes-repository.ts` implements the same repository port with Prisma.

### 3. Wire production dependencies in a builder

Create `src/app-builders/notes-builder.ts` and register it from `src/app-builders/app-builder.ts`:

```ts
export const buildNotes = (): void => {
    setNotesRepoInstance(prismaNotesRepo);
    setNoteService(actualNoteService);
    setOwnerLookup({
        getUserById: async (userId) => {
            const user = await auth()!.getUser(userId);
            return user ? { id: user.id, isActive: user.isActive } : undefined;
        }
    });
};
```

If Notes needs data from Auth, express that need as an `OwnerLookup` interface owned by Notes. The builder adapts Auth to that interface. This avoids coupling Notes to Auth's database or repository implementation. Call `buildNotes()` after any builder that configures a dependency Notes requires.

A controller can then call `noteService()!.create(...)` using the request's authenticated user ID. Keep HTTP parsing and response formatting in the controller; do not make controllers call repositories directly.

### 4. Test the service in isolation

Create `src/modules/notes/tests/notes.test.ts`. Configure the module with the in-memory adapter and deterministic dependency stubs in `beforeEach`:

```ts
beforeEach(() => {
    resetMockNotesRepo();
    setNotesRepoInstance(mockNotesRepo);
    setNoteService(actualNoteService);
    setOwnerLookup({
        getUserById: async (id) =>
            id === "test-user" ? { id, isActive: true } : undefined
    });
});

it("creates and returns a note for its owner", async () => {
    const note = await noteService()!.create({
        ownerId: "test-user",
        text: "Check the release"
    });

    expect(note.ownerId).toBe("test-user");
    expect(await noteService()!.getForOwner("test-user")).toContainEqual(note);
});
```

These tests exercise the real feature service and its rules while replacing only its external dependencies. Add focused cases for invalid input, missing records, and cross-module authorization behavior. Test the Prisma adapter separately when database-specific mapping or query behavior needs verification.

## Database and commands

The Prisma schema and CLI configuration are under `src/prisma`. SQLite migrations are stored beside the schema. Useful commands from the repository root:

```sh
npm run db:generate
npm run db:migrate -- --name add_notes
npm test -- --runInBand src/modules/notes/tests/notes.test.ts
npm run build
```

Generated Prisma client files are generated output; do not edit them directly.

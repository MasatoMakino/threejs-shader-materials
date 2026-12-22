# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Commands

Git runs on the host. Every pnpm command runs in the DevContainer:

```bash
devcontainer up --workspace-folder .
devcontainer exec --workspace-folder . pnpm install --frozen-lockfile
devcontainer exec --workspace-folder . pnpm run buildTS
devcontainer exec --workspace-folder . pnpm test
devcontainer exec --workspace-folder . pnpm run build
```

- `pnpm run build` compiles the TypeScript sources, the demo pages, and the API documents
- To serve the demo pages, run `devcontainer exec --workspace-folder . pnpm run server`. The server listens on container port 3456. `docker port <container> 3456` prints the host port

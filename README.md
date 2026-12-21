# Keel

The build stack that steadies the ship for the build.

Keel is a build stack: a web app, the handlers, and the workers the handlers run.
The base roles are orch, builder, audit, judge and observer.

## The repo

One branch for the work, main. The branch arch-stack holds the saved versions of the Arch stack.

## The tree

- app/ the web app with its page
- local/ the part of Keel on the machine of the user
- mcp/ the MCP adapter
- handlers/ the base handlers and the copy of the Arch handlers
- arch-reader/ the copy of the arch-reader app
- deploy/ what puts Keel on the droplet
- log/ the logs of this build

## Status

Pin test, 2026-12-20. Nothing is built yet: every file but this one and LICENSE is an empty placeholder.

## Pins back to the Arch stack "Keel"

| Lines of this file | Stack lines     | What they say                                                 |
| ------------------ | --------------- | ------------------------------------------------------------- |
| 1-3                | L5, L6, E0.14   | the name and the description, word for word                   |
| 5-6                | L3, E3.1, E0.14 | the three things Keel is made of; the names of the base roles |
| 8-10               | E1.1            | the repo and its branch                                       |
| 12-20              | E2.1            | the seven folders of the tree                                 |

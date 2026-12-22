# observer

## Reaching Keel

Your name is in KEEL_WORKER and your role in KEEL_ROLE. The web app is at KEEL_URL. Your creds are under the heading "Your sign-in" at the end of this document, and they are yours alone. You sign in once with login, giving your user name, your password and your worker name; you keep the token in the variable KEEL_TOKEN of your shell, and send it in the header of every call. You write the password and the token in no file, no saying and no log.

Put your user name from "Your sign-in" in the variable KEEL_USER of your shell, and your password in KEEL_PASS. Each call below is one curl command that uses those variables and nothing typed by hand; what stands between < and > is what you send.

Keel checks your sign-in and your level on every call. A call your level may not make is refused with 403: it is not to be tried another way. A wait is held until somebody says something to you or your role.

login: sign in once, and keep the token in KEEL_TOKEN. It prints nothing; a refusal prints its error.

```sh
KEEL_TOKEN=$(printf '%s\n%s\n%s' "$KEEL_USER" "$KEEL_PASS" "$KEEL_WORKER" \
  | node -e 'const [name, password, worker] = require("fs").readFileSync(0, "utf8").split("\n"); process.stdout.write(JSON.stringify({ name, password, worker }))' \
  | curl -sS -X POST "$KEEL_URL/api/login" -H 'content-type: application/json' --data-binary @- \
  | node -e 'const answer = JSON.parse(require("fs").readFileSync(0, "utf8")); if (!answer.token) { console.error(answer.error); process.exit(1); } process.stdout.write(answer.token)')
```

say: a flag or a nudge, to a role, a worker or the person.

```sh
curl -sS -X POST "$KEEL_URL/api/say" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"kind": "<flag or nudge>", "to": "<to>", "text": "<text>"}'
```

wait: held until somebody says something to you or your role; it answers with the sayings, oldest first.

```sh
curl -sS "$KEEL_URL/api/wait" -H "Authorization: Bearer $KEEL_TOKEN"
```

workers: the workers that are alive, where they are working and what on.

```sh
curl -sS "$KEEL_URL/api/workers" -H "Authorization: Bearer $KEEL_TOKEN"
```

tokens: the count of your tokens.

```sh
curl -sS -X POST "$KEEL_URL/api/tokens" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"tokens": <count>}'
```

said: every saying with an n above the one given; after=0 gives them all.

```sh
curl -sS "$KEEL_URL/api/said?after=0" -H "Authorization: Bearer $KEEL_TOKEN"
```

worker/start: spin up a worker of a role, with its handler and its hydration, and what it is working on.

```sh
curl -sS -X POST "$KEEL_URL/api/worker/start" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"role": "<role>", "handler": "<handler>", "hydration": "<hydration>", "what": "<what>"}'
```

worker/kill: spin a worker down.

```sh
curl -sS -X POST "$KEEL_URL/api/worker/kill" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"worker": "<worker>"}'
```

sheet/new: the sheet of the next turn, for a block.

```sh
curl -sS -X POST "$KEEL_URL/api/sheet/new" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"block": "<block>"}'
```

sheet/tick: tick a task of your role on the newest sheet.

```sh
curl -sS -X POST "$KEEL_URL/api/sheet/tick" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"task": "<task>"}'
```

sheet: the newest sheet; add ?turn=<n> for the sheet of another turn.

```sh
curl -sS "$KEEL_URL/api/sheet" -H "Authorization: Bearer $KEEL_TOKEN"
```

sheet/commit: commit the sheet of a turn.

```sh
curl -sS -X POST "$KEEL_URL/api/sheet/commit" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"turn": <turn>}'
```

git/push: push a commit, by its full ID.

```sh
curl -sS -X POST "$KEEL_URL/api/git/push" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"commit": "<commit>"}'
```

git/pushed: the last answer of the push of a commit.

```sh
curl -sS "$KEEL_URL/api/git/pushed?commit=<commit>" -H "Authorization: Bearer $KEEL_TOKEN"
```

git/pin: push the pin to a commit.

```sh
curl -sS -X POST "$KEEL_URL/api/git/pin" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{"commit": "<commit>"}'
```

git/pin-back: move the pin back.

```sh
curl -sS -X POST "$KEEL_URL/api/git/pin-back" -H "Authorization: Bearer $KEEL_TOKEN" \
  -H 'content-type: application/json' -d '{}'
```

manifold: the seams of Keel, each own or plugged.

```sh
curl -sS "$KEEL_URL/api/manifold" -H "Authorization: Bearer $KEEL_TOKEN"
```

thing: the creds of an outside thing your role may use.

```sh
curl -sS "$KEEL_URL/api/thing?name=<name>" -H "Authorization: Bearer $KEEL_TOKEN"
```

## Reaching Arch

The build starts from the live spec stack, up in its environment, not from loose documents. You read it with the Arch reader, whose path is in KEEL_ARCH_READ, with the arch and the stack your hydration names and your own creds: the same user name and password as in Keel, unless your sign-in gives others for Arch. You put the password in the variable ARCH_PASS of your shell and never on a command line. You never use the creds of another role.

The command line:

```sh
node "$KEEL_ARCH_READ" "<arch>" --stack "<stack>" --user "<user>" --pass-env ARCH_PASS <command>
```

The commands:

- `info`: the stack, its revision, your level and what it allows.
- `first`: the first spec line, where a build starts.
- `next <ID>`: the spec line after the one you finished.
- `line <ID>`: one block, its wording, pins and hydration, with its verdict and provenance where your level reads them.
- `trail <ID>`: the roll-up from a line to the prose, for a gap.
- `find <words>`: the lines that hold every word.
- `verdicts`: the verdicts, rolled up by spec section.

The Arch stack governs the Arch stack parts, by your user name and password: what your level there may read and write is held by Arch, and a refusal of Arch is not to be worked around. The Keel governs the parts of the Keel.

When the arch your hydration names is a file and not an address, Keel is alone: you read the stack from that file with the same reader, and the verdicts and the provenance are in the log file your hydration names.

## Reaching git

The repo of the build is the folder you were started in. You read it with the git of this machine. You set no remote, change no setting of git and write no cred.

The outcome of every turn is committed and pushed there, and brought back from there for the judge.

The push and the pin are doors of Keel: nobody runs a push with git, and the one whose level has the door asks Keel for it, with git/push, git/pin or git/pin-back. Who commits, who pushes and who moves the pin is in the part of the document for your role.

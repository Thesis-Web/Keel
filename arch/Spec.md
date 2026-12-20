# Keel · Spec

E0.1 Build in ID order. A block is normally one line. The order of the lines is the build order: no line needs what a later line makes.  ← B7.14 B4.5
Context · BOT WORDS: the build order is the order of the seat (the note on R2.1); the prose gives no build order.

E0.2 Build the first version: what the lines of this spec name, and nothing beside them. The work goes on from there.  ← B10.11 B4.19

E0.3 Build Keel live. Make no trial stack and no fake headless, and nothing else that fakes live: faking live is a workaround. Where a line can only be shown with a worker, it is shown with a real headless on a real model.  ← B10.8 B10.9

E0.4 Write no code that orchestrates a build. The orchestrator is the orch, an LLM under its handler. The router is runtime code, and it orchestrates nothing.  ← B1.5
Context · BOT WORDS: the design of the seat, carried from B1.5: the prose names a router and an orchestrator (L38) and does not say which is code. Asked on 12-20 at 02:13, the owner did not choose: "I like correct the most correct way".

E0.5 Keep the code small: some runtime code, an array and some HTML. The majority of the build stack is LLMs and handlers. Keel is one web app on one server: write nothing for a Kubernetes stack or something like it.  ← B1.4 B1.18

E0.6 Take the hydration and the blink from the Cortex system as an idea and a concept only: put no code of Cortex in Keel. Do not use the Nexus orch.  ← B1.15 B1.16

E0.7 Keel does not really hold persistent state: keep in Keel no record that a build needs in order to go on. Every such record is in the Arch stack or in the git.  ← B1.10 B4.1
Context · The gap and contra-diff log and a build log are held in the build stack and committed to git (L94, L95); they are named where they are made.

E0.8 Put nothing on timers. No code and no handler waits a set time for a worker or asks on a clock whether one is done: each one that finishes nudges the next, or leaves a flag.  ← B6.27

E0.9 Supply no model. The workers are on the machine of the user and run on the models of the user: the web app holds no model key and calls no model.  ← B1.6

E0.10 The sign-ins are held in the handler of the orch and are normally not put in durable memory: write none in the Arch stack, in the git or in a log.  ← B4.15
Context · OWNER WORDS, L47: "We normally do not put passwords in durable memory." BOT WORDS: the reading of the seat, carried from B4.15: "durable memory" is read as the Arch stack, the git and the logs.

E0.11 Build the base process as the base, not as the only way. Where a line says generally, normally, can or may, the user can have it otherwise: the roles of a build, how many agents it has and the order of the audit and the judge are fixed by no code.  ← B2.6 B5.25 B10.3 B6.33

E0.12 Build no sandbox, no learning on how to build agentic workers and no library of workers: none of them is designed.  ← B2.13 B2.24
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: on the sandbox: "I don't even know if it's needed at all. I just know that is one of the things in the past we have used". OWNER WORDS, chat 12-20 08:35, not yet in the prose: "marketplace is a later version lets just get the system built first."

E0.13 Build Keel to do its own job on its own. Keel is built first, and nothing in it needs the Bridge or Pulse to be there. Build nothing on the earlier line about hand-done audit handlers and Pulse: that line is wrong.  ← B7.12 B10.12 B1.12 B10.13

E0.14 Write the name as Keel. Where Keel is described, use the description word for word: the build stack that steadies the ship for the build. Name the base roles orch, builder, audit, judge and observer.  ← B3.1 B3.2 B3.3

E0.15 Use the words of section 3 of the blueprint for the things of a build, each with the one meaning it has there: worker or headless, handler, blink, hydrate, turn, block, section, promoted, handoff, state, provenance, outcome, the Bridge, and prose, outline, blueprint and engineering spec. Give none of these things a second name.  ← B3.4 B3.5 B3.6 B3.7 B3.8 B3.9 B3.10 B3.11 B3.12 B3.13 B3.14

E1.1 Make a git repo named Keel, with one branch, main. The files of Keel are kept in it. Its remote is set up by the owner: add none of your own.  ← B3.15 B5.18
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "repo Keel in git". BOT WORDS: the branch name main is the seat's, after the ExNulla site. Open: where the remote of the repo Keel is has not been said.

E1.2 Keel is its own package: one package.json at the top of the repo, named keel and marked private. It takes no code and no installed package from the repo of the ExNulla site.  ← B1.3 B1.4
Hydration · E1.1
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "I would think that it's basically it's own package so it's not putting strain on the page itself which doesn't have a backend... just my thoughts, but there might be a better way"

E1.3 Write the code of Keel in TypeScript, with strict on in tsconfig.json at the top of the repo and no strict check turned off. Build and run on Node 20 with npm, as the ExNulla site does.  ← B3.17
Hydration · E1.2
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "ts strict or rust for keel, and then what ever is needed for the web app part to fit in the web site." BOT WORDS: TypeScript is the pick of the seat between his two, carried from B3.17, his to overrule. Node 20 and npm are read from the ExNulla site (its workflows set Node 20, its package.json names npm) and from the droplet, which runs Node 20.

E1.4 Give package.json these scripts. `build` compiles the TypeScript into dist/. `typecheck` checks the types and writes nothing. `format:check` runs Prettier in check mode over the repo. `lint` runs ESLint over the code and then `format:check`. `gate` runs `lint`, `typecheck` and `build`, in that order, and stops at the first that fails. `start` starts the web app from dist/.  ← B6.13 B10.2 B3.17
Hydration · E1.2 E1.3
Context · OWNER WORDS, L64: "does it have Prettier, does it have lint, does it have whatever it needs to pass the git". BOT WORDS: ESLint and the names of the scripts are the seat's; format:check, lint and gate are the names the ExNulla site uses.

E1.5 Make the web app start. `npm start` runs one Node process, the compiled app/server.ts, which listens on the address and the port of the settings KEEL_HOST and KEEL_PORT, and without them on 127.0.0.1 and 8795. It answers under the path /keel/ and nowhere else: /keel/ gives a page that shows the name Keel, and /keel/api/version gives `{ "commit": "<the full git commit it was built from>" }`.  ← B2.1 B1.18
Hydration · E1.4
Context · BOT WORDS: the names of the settings, the number 8795, the file name and the version route are the seat's. 8795 was free on the droplet on 12-20; Arch has 8790 there.

E1.6 Keel goes live from its own git with atomic pins, as the ExNulla site does. Write deploy/ship.sh. Run in the repo at a commit that is on main, with nothing uncommitted, it builds that commit, copies what the web app needs to run into a release folder of its own on the droplet, /home/deploy/keel/releases/<the full commit>/, notes the release that was live in the link /home/deploy/keel/previous, and repoints the one link /home/deploy/keel/current to the new folder in one act. It reaches the droplet by the settings DEPLOY_HOST and DEPLOY_USER and puts no cred in the repo. It never changes or removes a release that is there.  ← B10.7 B2.14
Hydration · E1.5 E1.4
Context · BOT WORDS: read from the git of the ExNulla site, as L157 says to: its deploy script keeps a folder for each release, named by the commit, and repoints one link named current. The folder /home/deploy/keel, the link previous and the names of the script and of the settings are the seat's. This line stands in section 1 so that every later block can be pushed live.

E1.7 Mount Keel on the droplet, at least for now, beside Arch and apart from the code of the ExNulla site, at exnulla.com/keel/. Keep two files in deploy/. keel.service is a systemd unit that runs `node dist/app/server.js` as the user deploy from /home/deploy/keel/current, with KEEL_HOST=127.0.0.1 and Restart=always. nginx-keel.conf holds the lines for the site file of exnulla.com: `location = /keel` answers 301 to /keel/, and `location ^~ /keel/` passes to http://127.0.0.1:8795 with the Host header and the address of the caller, with proxy_buffering off and proxy_read_timeout 24h, so that a call the web app holds open is not cut. Add no host name and no subdomain. Make deploy/ship.sh restart keel.service after it repoints current. The site file is changed and nginx reloaded once, at the yes of the owner.  ← B1.2 B1.3 B7.2
Hydration · E1.5 E1.6
Context · OWNER WORDS, 12-20 about 10:44, asked whether Keel may be mounted as Arch is, under a path of exnulla.com with no new host name: he chose "Yes, at exnulla.com/keel/". BOT WORDS: read from the droplet on 12-20: Arch is one Node process under systemd, arch.service, on 127.0.0.1:8790, and nginx passes / and /api/ of exnulla.com to it; the ExNulla site is static files. The names of the two files and the 24 hours are the seat's; the 24 hours is so that a worker that waits to be nudged is not cut off and made to ask again. His rule to the seats of 12-19: no server restart without his yes.

E1.8 Write deploy/pin-back.sh, for when a version of Keel that went live is bad. It repoints /home/deploy/keel/current, in one act, to the release that the link previous names, and restarts keel.service. It changes and removes no release.  ← B9.14 B2.14
Hydration · E1.6 E1.7
Context · BOT WORDS: the name of the script is the seat's.

E1.9 On this build the base process holds. The builder commits each block to main and does not push. The audit pushes the commit after it passes it, and runs deploy/ship.sh on it. The judge moves the pin back with deploy/pin-back.sh when the pushed build fails live testing; the orch can too.  ← B8.11 B5.15 B5.16 B5.17
Hydration · E1.6 E1.8
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." The prose still has it otherwise: L108 the orch moves the pin back, L135 the builders push and roll back. OWNER WORDS, L79: "On my builds it is commit and push on every block."

E2.1 Lay the repo Keel out in seven folders at its top, and put the code of Keel nowhere else: app/, the web app with its page; local/, the part of Keel on the machine of the user; mcp/, the MCP adapter; handlers/, the base handlers; arch-reader/, the copy of the arch-reader app; deploy/, what puts Keel on the droplet; log/, the logs of this build. The lines of this section name the files of each. Keep dist/ and node_modules/ out of the git.  ← B3.18 B3.15
Hydration · E1.1 E1.4
Context · BOT WORDS: the names of the folders and of every file in this section are the seat's. OWNER WORDS, 12-20 about 10:44, asked who names the folders and files of the repo Keel: he chose "Architect names", each name his to change before he ratifies.

E2.2 app/server.ts holds the start of the web app and nothing else: it listens, serves the page, and hands every path under /keel/api/ to app/api.ts.  ← B2.1
Hydration · E1.5 E2.1

E2.3 Make app/api.ts. It holds the API the workers reach: every route under /keel/api/, and nothing that is not a route. Move the version route into it.  ← B2.1 B5.4
Hydration · E1.5 E2.1

E2.4 Make app/router.ts. It holds the router and the array: the runtime code that carries a flag or a nudge from one worker to another. It imports nothing from app/api.ts or app/server.ts. For now it holds one comment line that says what it holds.  ← B2.1 B5.7 B1.5
Hydration · E2.1 E0.4
Context · BOT WORDS: the router as code in the web app is the design of the seat, carried from B1.5 and B5.7. OWNER WORDS, L37: "some runtime code, an array, some HTML"; that the array is the router's is the reading of the seat.

E2.5 Make app/page/index.html, the page of the build stack, and move the page into it: one HTML file, with its styles and its script inside it. app/server.ts serves it at /keel/.  ← B2.2
Hydration · E1.5 E2.1
Context · BOT WORDS: one file for the page is the choice of the seat, after the page of Arch, which is one HTML file.

E2.6 Make local/main.ts. It holds the start of the part of Keel on the machine of the user, which reaches the web app through the API. For now it holds one comment line that says what it holds.  ← B1.8 B2.4
Hydration · E2.1
Context · BOT WORDS: the part of Keel on the machine of the user is the design of the seat, carried from B1.8: a page on a server cannot start a thing on the machine of the user unless something on that machine is there to start it.

E2.7 Make local/headless.ts. It holds the starting of a headless as an instance of its own, and the killing of one. For now it holds one comment line that says what it holds.  ← B2.4 B5.5
Hydration · E2.1 E2.6
Context · BOT WORDS: the design of the seat, carried from B2.4. OWNER WORDS, 12-20 about 10:44, asked what runs this part and on which systems: he chose "Both": systemd where the machine has it, a detached process where it does not.

E2.8 Make mcp/adapter.ts. It holds the MCP adapter: a thin layer over the API that gives a headless the calls of the API as tools. For now it holds one comment line that says what it holds.  ← B5.6
Hydration · E2.1
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "mcp adapter if needed, and api can't do it or mcp is better?" BOT WORDS: the answer of the seat, carried from B5.6: the API stays the one door; the adapter is for a headless that is not free to run commands, and the seat puts it in the first version.

E2.9 Make the base handlers in handlers/, one document for each role: orch.md, builder.md, audit.md, judge.md and observer.md. The two orchs run on the one orch.md. For now each document holds one heading, the name of its role.  ← B2.5 B2.6 B3.18 B3.3
Hydration · E2.1 E0.14

E2.10 Put a copy of the arch-reader app in arch-reader/: the file arch-read.mjs as it stands at the head of the repo arch-reader-app, unchanged. Leave the folder out of ESLint and Prettier, so that the copy stays as it is.  ← B2.22 B3.18 B3.19
Hydration · E2.1 E1.4
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "the arch reader is build ... so you should be able to put a copy in there, and also it should have a git repo so it doesn't get lost... just call it arch-reader app" BOT WORDS: the repo arch-reader-app was made on the machine of the owner on 12-20, at ~/repos/arch-reader-app, with no remote.

E2.11 Make log/gap-and-contra-diff.md, the gap and contra-diff log of this build. A builder can normally write in it: a gap it met, or a place where what it built differs from its line. It is committed to git with the block. A build log is fine too: when one is kept, it is log/build.md.  ← B2.18 B4.14 B8.13
Hydration · E2.1

E3.1 Make app/records.ts. It holds the shapes of what crosses the API, as TypeScript types, and no code that runs: it imports nothing. app/, local/ and mcp/ take their shapes from it. Keel is made of three things, a web app, the handlers and the workers the handlers run, and its data is of those three only.  ← B1.1 B5.4
Hydration · E2.1 E2.3
Context · BOT WORDS: the name of the file is the seat's.

E3.2 Add the type Key to app/records.ts: a string of 64 small hex characters. The part of Keel on the machine of the user makes one at random when it starts and holds it in memory. The key ties a page, a machine and the workers of that machine together: the web app knows a caller by the key it sends, and holds no account and no password of its own.  ← B1.7
Hydration · E3.1 E2.6
Context · BOT WORDS: the key is the design of the seat: the prose says a worker reaches the web app through an API (L39) and does not say how the web app knows whose worker it is. A key made on the machine of the user needs no account in Keel and nothing kept on the server.

E3.3 Add the type Worker: `{ worker: string; role: string; handler: string; by: string; started: string; tokens: number | null }`. worker is the name the machine gives a headless when it starts it; role is the word the one that asked for it gave; handler is the name of the handler document it was started with; by is the worker that asked for it, or the word user; started is the time in ISO 8601, UTC; tokens is the last count the worker reported, and null until it reports one. A worker is the same thing as a headless: an LLM that is there to be controlled by a handler. role is a string: no code holds a list of roles.  ← B2.7 B1.19
Hydration · E3.1 E0.11

E3.4 Add the type Saying, a flag or a nudge on its way: `{ n: number; kind: "flag" | "nudge"; from: string; to: string; text: string; at: string }`. n counts up from 1 under each key; from is the worker that said it, or the word user; to is a worker, a role, or the word person; at is the time in ISO 8601, UTC. Put the array in app/router.ts in the place of its comment line: one Map from a Key to the list of the sayings under that key that nobody has taken yet. It is memory only. No worker carries the build in its context, and no saying carries it either: an array that is thrown away loses no build.  ← B5.7 B1.11
Hydration · E3.1 E2.4 E3.2
Context · BOT WORDS: the shape is the seat's. OWNER WORDS, L37: "some runtime code, an array, some HTML"; that this is the array is the reading of the seat.

E3.5 Give Keel no record of where a build stands. The state of a build is read from the Arch stack and the git: the block it is on, and the provenance and the verdicts on that block. In the Arch stack are the prose, the outline, the blueprint and the engineering spec: prose is law, the outline is law under the prose, the blueprint is law under the outline, and the engineering spec is the build sheet of the builders. Every section and every line there is pinned together, so that a worker goes from one document to another by the pins, without having to read all of the documents. Keel copies none of it: declare no type for a stack line, a pin, a verdict or a provenance entry.  ← B4.16 B4.2 B4.4
Hydration · E0.7 E3.1

E3.6 What the workers read and write in the Arch stack is used as Arch gives it. The hydration blocks are in the spec already. The expected output is with the judge: one, or more than one when it judges a block of more than one line. The provenance is written into the Arch stack by the audit, the judge and the architect: it says what was done wrong and why, and it is what the LLMs are hydrated with, so that they know they have done this before. The context is written by those that can write provenance, when there needs to be. Make no store in Keel for any of the four.  ← B4.3 B4.6 B4.9 B4.10
Hydration · E3.5

E3.7 The verdict is one of five words, written by the judge: regression, progression, correct, superseded or wrong. Only correct is a full pass. Progression is progress, but not a full pass. Regression, superseded and wrong are fails. Arch as it is live takes four words: pass, progress, fail and refused. Until Arch takes the five, the judge gives Arch pass for correct, progress for progression and fail for the other three, and begins its provenance entry on that line with the one word of the five. The five words and this table are wording for the handler of the judge: put them in no code.  ← B4.7 B4.8
Hydration · E3.5 E0.4
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the five words + writing the verdict and providense... the arch will adobt the Keel hanlders once they are built so everything will be the same." BOT WORDS: the table from the five words to the four is the seat's, made from B4.8, so that a judge can write a verdict in Arch as it is today. It falls away when Arch takes the five words; that amendment to Arch is not built (seat one, 12-20 11:46).

E3.8 The mark that a block is complete is made on the spec lines of the block in the Arch stack when the verdict is correct, so that the workers know that part is done and which block is up. It is atomic: it cannot be gone back on and adjusted. Arch as it is live has no such mark. Until it has, the mark is read from the verdicts in Arch: a block is complete when every spec line of it holds the verdict pass and that verdict is not stale, and the block that is up begins at the first spec line, in ID order, that does not. Keel makes no mark of its own: no tick box and no list of finished lines, in any file.  ← B4.11
Hydration · E3.7 E3.5
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "somehow the spec file needs a line or lines to be marked complete by the llm so that they know that part is done and the next line, lines, block or section is up ... so this might take an amendment to the stack ... atomic is hard for the llm to back track and fake, compared to a tick box that they can go back and adjust, we have used atomic push pins with sha256 and checkpoint index before" BOT WORDS: reading the mark from the verdicts is the stand-in of the seat until Arch has the mark, and it is not atomic: a verdict in Arch can be given again. Open, his to rule to seat one: whether the code pins at a commit of Arch build 32 are the mark, or a checkpoint index beside them. OWNER WORDS, typed 12-20 13:14, not yet in the prose: "well on the file tree... We care about how the files are set up and versions not the specific name."

E3.9 In the git of a build are the outcome of every turn, committed and pushed, and the pin of the build: an atomic pin where atomic pins are used, as they generally are. The outcome sits there in git, and it is brought back from git for the judge. Where the built code of a build lands, the names of its files, what a turn leaves behind and what a finished build leaves behind are whatever the blueprint and the spec of that build say: Keel names none of it and holds to how the files are set up and to their versions. Keel writes no file of a build outside the repo of that build, so a failed turn leaves no stray orphan files.  ← B4.12 B4.13 B9.15 B3.16 B4.18
Hydration · E3.5 E1.9
Context · OWNER WORDS, L141: "I would keep the outcome of a turn in git." and "Maybe there is a better way." OWNER WORDS, typed 12-20 13:14, not yet in the prose: "We care about how the files are set up and versions not the specific name. As we don't know what all the files are... reel_filename_date-v#..." BOT WORDS: read as: no rule of Keel hangs on the name of a file of a build, and a version is a commit or a pin. Open: whether "reel_filename_date-v#" is a pattern he wants the files of a build named by; the seat has written no such rule.

E3.10 The sign-ins of a build are one file on the machine of the user, written by the user: JSON, `{ "arch": string, "stack": string, "repo": string, "roles": { "<role>": { "user": string, "passFile": string } } }`. arch is the address of the Arch server, or the path of a stack file where the Arch reader is used without a server; stack is the name of the stack there; repo is the folder of the git repo of the build on that machine; under roles each role has the login of that role in the Arch stack and the path of the file whose first line is its password. Add the type SignIns to app/records.ts. The user hands the file to the first orch when the user starts the build. No shape of Keel holds a password: only the path of its file.  ← B2.17 B2.16 B5.3
Hydration · E3.1 E0.10
Context · OWNER WORDS, L47: "We normally do not put passwords in durable memory." BOT WORDS: the file and its shape are the design of the seat. The path of the password file is handed around in the place of the password, as the Arch reader takes it (--pass-file), so that no password crosses the server or sits in the context of a worker.

E3.11 The part of Keel on the machine of the user takes five settings from its environment. KEEL_URL is the address of the web app; without it, https://exnulla.com/keel. KEEL_SIGNINS is the path of the sign-ins file. KEEL_HANDLERS is the folder of the handler documents of this Keel setup; without it, the folder handlers/ of the repo Keel it runs from. KEEL_HEADLESS is the command of the user that starts one headless on a model the user pays for; in it the word {prompt} stands for the path of the file that holds what the headless is to read first. KEEL_SYSTEMD is yes, no or auto; without it, auto. How free a headless is to run commands is set by the user, in that command: Keel adds nothing to the command and takes nothing from it. A Keel setup is the handlers and the workers of one build type, and a user adds an agent by putting its handler document in the folder. Add the type LocalSettings to app/records.ts, one field for each setting.  ← B8.17 B7.3 B2.20 B2.19
Hydration · E3.1 E0.9 E2.9 E3.10
Context · OWNER WORDS, L132: "Mine run with dangerously bypass permissions on, or Codex YOLO, because I handle most of my governance through the stack." BOT WORDS: the names of the settings are the seat's. That the command is the user's is the answer of the seat to the question of which command starts a worker: the spec writes no flag of any model, so a build runs on whatever headless the user has.

E3.12 A handoff is a text and no file: from the orch to the other orch, and from the observer to the idle orch. There is no handoff between the workers. It travels as a Saying of kind flag, or as the hydration of the one that is started with it, and the web app keeps it nowhere once it is taken. Add no type for what a handoff says: its wording is in the handlers.  ← B4.17
Hydration · E3.4

E4.1 Make the route the part on the machine of the user holds open: `GET /keel/api/local/stream`. Every route under /keel/api/ but version takes the key in the header `Authorization: Bearer <key>`; without a key of the form of Key the answer is 401 with the body `{ "error": "Send the key of your machine." }`, and every answer of the API that is not 200 has a body of that shape. With a key, this route answers 200 as text/event-stream and stays open: that machine is connected under that key until the stream ends. A second stream with the same key ends the first. The web app sends its orders to the machine down the stream, each as one event with a name and one line of JSON that holds a number, ask, which counts up. The web app writes no key and no body of a call to a log.  ← B5.5 B1.8
Hydration · E2.3 E3.2 E1.7
Context · BOT WORDS: the design of the seat, carried from B5.5: the machine of the user calls out to the web app and holds the call open, so that nothing has to be opened on that machine and nothing asks on a clock.

E4.2 Make `POST /keel/api/worker/start`, the call by which an orch asks for a headless, and `POST /keel/api/local/reply`, the call by which the machine answers an order. start takes `{ "role": string, "handler": string, "hydration": string, "by": string }` and sends the machine of that key the event start with those four fields and ask. reply takes `{ "ask": number, "ok": true, ... }` or `{ "ask": number, "ok": false, "error": string }`. When the reply to a start has ok true and `"worker": string`, start answers 200 with `{ "worker": string }`; when it has ok false, start answers 502 with that error text. With no machine connected under the key, start answers 409 with "No machine is connected with this key. Start the part of Keel on the machine first." A body that lacks one of the four gives 400 with "Send role, handler, hydration and by." Every worker relies on an orch for its handler and its hydration: the route gives the machine what the caller named and nothing more. The web app writes no key and no body of a call to a log.  ← B5.5 B6.10 B7.5
Hydration · E4.1 E3.3

E4.3 Make `POST /keel/api/worker/kill`. It takes `{ "worker": string, "by": string }`, sends the machine the event kill with both and ask, and answers 200 with `{ "killed": true }` when the reply has ok true, or 502 with the error text of the reply. A body that lacks one of the two gives 400 with "Send worker and by." A worker that stays alive too long, does not die after its turn or does not do what it is supposed to do is off the ranch and has to be killed: this is the call the orch has it killed with. Whatever is in that turn may be lost.  ← B8.15 B9.7
Hydration · E4.2
Context · BOT WORDS: who has a worker killed is the reading of the seat, carried from B8.15: the observer tells the orch, and the orch has it killed. The route does not check who calls it: a role is held to its job by its handler.

E4.4 Make `GET /keel/api/workers`. It sends the machine the event list with ask and answers 200 with `{ "workers": Worker[] }`, the list in the reply: the headless of that machine that are alive at that moment. It is how the observer watches the processes of a turn, and how a death that was not planned is seen. The web app keeps no list of workers of its own.  ← B6.28 B9.3
Hydration · E4.2 E3.3

E4.5 Make `POST /keel/api/say`, the call by which a worker talks out. It takes `{ "kind": "flag" | "nudge", "from": string, "to": string, "text": string }`, puts a Saying in the array of that key with the next n and the time, and answers 200 with `{ "n": number }`. A body that lacks one of the four gives 400 with "Send kind, from, to and text."; another kind gives 400 with "kind is flag or nudge." It answers under any key that has had a stream since the web app started, and 409, with the text for no machine, under any other. The router carries the saying and does nothing else with it: it reads no text and acts on none. The workers generally do not talk back and forth with each other directly; the observer is the one that normally talks to the others. The web app writes no key and no body of a call to a log.  ← B5.7 B5.19
Hydration · E3.4 E4.1

E4.6 Make `GET /keel/api/wait?worker=<worker>&role=<role>`, the call by which a worker that is idle waits to be nudged. It is held open until the array of that key holds a Saying whose to is that worker or that role; then it answers 200 with `{ "sayings": Saying[] }`, all that match, oldest first, and takes them out of the array. When one is there already it answers at once. A saying is taken once. A call that ends before it is answered takes nothing. Without worker it gives 400 with "Send worker."; role may be left out. The page waits the same way, with worker=person. Nothing here is on a clock: a wait ends because somebody said something. A worker that is nudged does not need to talk back.  ← B5.7 B5.20
Hydration · E4.5 E0.8

E4.7 Make `POST /keel/api/tokens` and `GET /keel/api/status`. tokens takes `{ "worker": string, "tokens": number }`, sends the machine the event tokens with both and ask, and answers 200 with `{ "ok": true }` on a reply with ok true; a body that lacks one gives 400 with "Send worker and tokens." status answers 200 with `{ "connected": boolean, "workers": Worker[], "waiting": number }`: whether a machine is connected under the key, the list the machine gives when one is, an empty list when none is, and how many sayings under the key nobody has taken. These two are what Keel gives the Bridge: the token counts and what is going on in the build stack, so that a person can see that somebody is over budget or that something is wrong in the build.  ← B5.22 B7.13
Hydration · E4.4 E4.5

E4.8 Make `POST /keel/api/build/start`, the call behind the button that spins up the first orch. It takes `{}`, sends the machine the event begin with ask, and answers 200 with `{ "worker": string }`, the first orch, on a reply with ok true, or 502 with the error text of the reply. With no machine connected it answers 409 with the text for no machine. A build starts when the user says go, and at no other time: nothing but this route sends begin.  ← B5.1 B6.2 B10.1
Hydration · E4.2 E3.10

E4.9 Make `POST /keel/api/build/stop`, the call behind the button that stops the build. It takes `{ "now": boolean }`. With now false it puts in the array a Saying of kind flag, from user, to the role orch, with the text stop, and answers 200 with `{ "n": number }`: the build then stops where the orch stops it, after the builder or the judge of the turn is done. With now true it sends the machine the event killall with ask, empties the array of that key, and answers 200 with `{ "killed": string[] }`, the workers named in the reply: that is the stop for an emergency, in the middle of a turn, and it loses whatever was in the middle. Without now it gives 400 with "Send now."  ← B5.2 B1.14 B6.36 B9.12
Hydration · E4.8 E4.5 E4.3
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stop button is a good thing to have". OWNER WORDS, L148: "In an emergency you stop it in the middle, and you lose whatever you were in the middle of." BOT WORDS: the two kinds of stop are the reading of the seat, carried from B6.36: one that waits and one for an emergency.

E4.10 The interface of a worker to the Arch stack is the Arch reader, with the sign-in of its own role: `node <the repo Keel>/arch-reader/arch-read.mjs <arch> --stack <stack> --user <user> --pass-file <passFile> <command>`. The workers go straight to the Arch stack as it sits, and build off it as it is designed to be built off; each role signs in with its own sign-in, and an agent that is added is signed in the same way. What a role reads and writes there is held by that sign-in. Put no route, no proxy and no cache of Keel between a worker and Arch.  ← B5.8 B5.9 B8.2 B1.13
Hydration · E2.10 E3.10 E3.5
Context · BOT WORDS: "held by its own sign-in" is the reading of the seat of "Each role signs in to Arch" (L48), carried from B8.2.

E4.11 The interface of a worker to the GitHub, git or GitLab of the user is the git command of that machine, run in the repo the sign-ins file names, with the remote and the creds the user set up. A build relies on that link and on those creds. Keel holds no cred of a git host, sets no remote and changes no setting of git.  ← B2.15 B7.4 B1.9
Hydration · E3.10 E3.9

E4.12 The connection of the web app itself to the GitHub or the GitLab of a user is the git connection of Arch: one module, built for Arch, that Keel can carry, with a GitHub app for GitHub and a deploy key for any other git host. It is built for Arch and is not live. Until it is live on exnulla.com, write nothing for it in Keel: the link of a build to its git is the one on the machine of the user.  ← B2.21
Hydration · E4.11
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "I don't use gh much anymore , but the web apps should be able to be connected to a users gh and gl if possible so if that means building a gh app then now is the time I would think" OWNER WORDS to seat one, 12-20, on the git connection of Arch: "both should have it". BOT WORDS: seat one built it as Arch build 31, tested and not live on 12-20 11:46. Open: what the web app of Keel does on the git of a user through this connection is not said; the prose has the workers commit and push from the machine of the user. A line that carries the module in takes a new number at the end of this section when build 31 is live.

E4.13 A build relies on the Arch stack: if Arch cannot be reached, nothing can be built, unless there is a copy of the files of the Arch stack and an Arch reader to load them into. A user who is not using the Arch stack, or who has such a copy, gives the Arch reader the stack as a file on their machine, and the sign-ins file names the path of that file as arch. Build no upload in Keel for it: the file stays on the machine of the user.  ← B5.24 B7.1 B9.11
Hydration · E2.10 E4.10
Context · BOT WORDS: "upload" in L28 is read as giving the Arch reader the file on the machine of the user, which is what the arch-reader app as built takes: a stack file, an editor saved with Save HTML, or a reader file.

E5.1 Make the part of Keel on the machine of the user start. Add the script `local` to package.json: it runs dist/local/main.js. local/main.ts reads the five settings. Without KEEL_SIGNINS it prints "Set KEEL_SIGNINS to the path of your sign-ins file." and exits 1. Without KEEL_HEADLESS, or with one that has no {prompt} in it, it prints "Set KEEL_HEADLESS to the command that starts one headless, with {prompt} in it." and exits 1. When the sign-ins file cannot be read as SignIns it prints "<path> is not a sign-ins file." and exits 1. Then it makes a Key from 32 bytes of the random source of the system, opens the stream of the API with it, and prints one line: the address of the page, KEEL_URL, then /#, then the key. It keeps the key in memory only. When the stream ends, it opens the stream again with the same key. It starts no headless until it is ordered to: Keel runs nothing until it is started.  ← B6.1 B1.8
Hydration · E2.6 E3.11 E4.1 E3.2 E4.7
Context · BOT WORDS: the design of the seat, carried from B1.8; the name of the script and the three texts are the seat's.

E5.2 Make the part start a headless, in local/headless.ts, called from local/main.ts on the event start. The role and the handler must each be small letters, digits and hyphens; otherwise it replies ok false with "A role and a handler are named in small letters, digits and hyphens." The handler document is the file <handler>.md in the folder of KEEL_HANDLERS; when there is none it replies ok false with "No handler document named <handler>." It names the worker <role>-<count>, where count is how many headless this part has started, this one counted. It writes what the headless is to read first, the handler document and after it the hydration, to the file <worker>.prompt in a folder of its own, open to this user only, under XDG_RUNTIME_DIR, or under the temp folder of the system where there is none. It runs KEEL_HEADLESS through the shell with {prompt} replaced by the path of that file, in the folder repo of the sign-ins file, with these added to its environment: KEEL_URL, KEEL_KEY, KEEL_WORKER, KEEL_ROLE, KEEL_HANDLERS, KEEL_SIGNINS, and KEEL_ARCH_READ, the path of arch-reader/arch-read.mjs in the repo Keel the part runs from. The headless is an instance of its own: in a process group of its own, and not ended when the part ends. Keel keeps none of its output. Then it replies ok true with the worker. With KEEL_SYSTEMD=no this is the only way a headless is started.  ← B5.5 B7.3
Hydration · E2.7 E5.1 E4.2 E3.11 E3.10 E2.10
Context · BOT WORDS: the design of the seat, carried from B5.5; the names of the worker, of the file and of the seven variables are the seat's. A build relies on the models the user pays for: the command is the user's and Keel adds no model to it.

E5.3 Where the machine has systemd, start the headless under it. With KEEL_SYSTEMD=yes, or with auto when `systemctl --user show-environment` exits 0, the part starts the same command, in the same folder and with the same environment, with systemd-run --user, as a transient unit of the user named keel-<worker>, and does not wait for it. With auto where that probe fails, it starts the headless as the line before this one has it. With yes where the probe fails, it replies ok false with "KEEL_SYSTEMD is yes and systemd does not answer on this machine."  ← B2.4
Hydration · E5.2
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the user cannot use an ide that spins up the agents under it... we have used daemons, but as of late it seems we use sysctl or something and the instance of the headless is not owned by the ide the user is using... each instance of the headless is different instance so tokens context windows don't build on the ide nor on the headless workers" OWNER WORDS, 12-20 about 10:44, asked what runs this part and on which systems: he chose "Both". BOT WORDS: "sysctl or something" is read as systemd, by systemd-run. The probe and the name of the unit are the seat's.

E5.4 Make the part answer the events list and tokens. On list it asks the system, at that moment, whether each headless it started is alive, its unit active or its process group there, and replies ok true with `"workers"`: the living ones as Worker. One it finds dead it forgets, and it removes its prompt file. On tokens it notes the count on that worker and replies ok true; for a worker that is not alive it replies ok false with "No living worker named <worker>." The part gives a headless its handler and its hydration once, at its start, and nothing after: a worker gets one turn, and can never take another hydration.  ← B8.14 B6.28
Hydration · E5.2 E5.3 E4.4 E4.7

E5.5 Make the part answer the events kill and killall. On kill it ends that headless at once, its unit or its whole process group, removes its prompt file and replies ok true; for a worker that is not alive it replies ok false with "No living worker named <worker>." On killall it does so to every living headless it started and replies ok true with `"killed"`: their names. A worker that goes rogue has to be killed, and whatever is in that turn may be lost, because nothing in that turn can be trusted: the part saves nothing of a headless it kills.  ← B9.7 B6.36
Hydration · E5.4 E4.3 E4.9

E5.6 Make the part answer the event begin: the user says go. When a headless it started is alive it replies ok false with "A build is running on this machine. Stop it first." Otherwise it reads the sign-ins file again and starts the first orch as any headless is started: role orch, handler orch, by user, and as its hydration the line "First orch. The user said go. The sign-ins file is <path> and holds:" followed by the file as it is. That is how the user hands the first orch the sign-ins. begin does not ask whether the build is new: after a freeze or a stop, the build goes on from where it stands in the Arch stack and the git when it is started again, and the orch finds where that is.  ← B5.3 B6.2 B9.10
Hydration · E5.2 E4.8 E3.10 E0.10
Context · BOT WORDS: that the user starts the build again after a freeze or a stop is the reading of the seat, carried from B9.10.

E6.1 Wire the page to the API. The page takes the key from the part of its address after the # and keeps it in memory only; it sends it in the header and never in an address. Without a key it shows one sentence, "Start the part of Keel on your machine and open the link it prints.", and no button. With a key it shows whether the machine is connected and the workers that are alive, from status; a button Start, which calls build/start; a button Stop, which calls build/stop with now false; a button Stop now, which asks once "This kills every worker and loses the turn. Stop now?" and then calls build/stop with now true; and what the observer or the orch says to the person, each saying as it comes from a wait held with worker=person. It reads status when it is opened, when it comes to the front, after each button and after each saying. An answer of the API that is not 200 is shown with its error text.  ← B5.1 B5.2 B5.21
Hydration · E2.5 E4.8 E4.9 E4.7 E4.6 E5.1

E6.2 Wire the workers to the API. Put the same section, word for word, at the top of each of the five handler documents, under the heading of the role, headed "Reaching Keel". It says: your name is in KEEL_WORKER and your role in KEEL_ROLE; the web app is at KEEL_URL; every call carries the header with the key in KEEL_KEY. Then it gives the calls a worker makes, each as one curl command that uses those variables and nothing typed by hand: say, wait, workers, tokens, worker/start and worker/kill. It says that from is always your own name, that a wait is held until somebody says something to you or your role, and that the key is written nowhere.  ← B5.4 B1.7
Hydration · E2.9 E5.2 E4.5 E4.6 E4.4 E4.7 E4.2 E4.3
Context · BOT WORDS: the name and the place of the section are the seat's.

E6.3 Wire the workers to Arch. After "Reaching Keel", put the same section in the five handler documents, headed "Reaching Arch". It says: the build starts from the live spec stack, up in its environment, not from loose documents; you read it with the Arch reader, whose path is in KEEL_ARCH_READ, with the arch, the stack and the sign-in of your own role, which are in your hydration; you never use the sign-in of another role. It gives the command line once, and the commands info, first, next, line, trail, find and verdicts. It says: the Arch stack governs; what your role may touch on this machine, what must be kept apart and what may leave the machine are read from the Arch stack, and Keel sets none of it; when it is not in there, say so to the orch, for it should be.  ← B8.1 B6.3 B5.9
Hydration · E6.2 E4.10 E3.10
Context · OWNER WORDS, L134: the Arch stack governs. BOT WORDS: open: the Keel stack itself has no lines yet on what each role may touch on the machine; by L134 they should be in it, and they are the owner's to give.

E6.4 Wire the workers to git. After "Reaching Arch", put the same section in the five handler documents, headed "Reaching git". It says: the repo of the build is the folder you were started in; you use the git of this machine there, with the remote and the creds the user set up; you set no remote, change no setting of git and write no cred. The outcome of every turn is committed and pushed there, and brought back from there for the judge. Who commits, who pushes and who moves the pin back is in the part of the document for your role.  ← B7.4 B4.12
Hydration · E6.3 E4.11 E1.9

E6.5 Wire nothing to the Bridge: it is not built. What the Bridge will use is there already: build/start to start a build, build/stop for a stop button, and status for the token counts and what is going on in the build stack. Put no address of the Bridge and no button to it in Keel, and no button from it: a button to go to the build stack is the Bridge's to have, and should not really be needed if everything is going well.  ← B5.23 B5.22
Hydration · E4.8 E4.9 E4.7 E0.13

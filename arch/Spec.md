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

E1.7 Mount Keel on the droplet, at least for now, beside Arch and apart from the code of the ExNulla site, at exnulla.com/keel/. Keep two files in deploy/. keel.service is a systemd unit that runs `node dist/app/server.js` as the user deploy from /home/deploy/keel/current, with KEEL_HOST=127.0.0.1 and Restart=always. nginx-keel.conf holds the lines for the site file of exnulla.com: `location = /keel` answers 301 to /keel/, and `location ^~ /keel/` passes to http://127.0.0.1:8795 with the Host header and the address of the caller. Add no host name and no subdomain. Make deploy/ship.sh restart keel.service after it repoints current. The site file is changed and nginx reloaded once, at the yes of the owner.  ← B1.2 B1.3 B7.2
Hydration · E1.5 E1.6
Context · OWNER WORDS, 12-20 about 10:44, asked whether Keel may be mounted as Arch is, under a path of exnulla.com with no new host name: he chose "Yes, at exnulla.com/keel/". BOT WORDS: read from the droplet on 12-20: Arch is one Node process under systemd, arch.service, on 127.0.0.1:8790, and nginx passes / and /api/ of exnulla.com to it; the ExNulla site is static files. The names of the two files are the seat's. His rule to the seats of 12-19: no server restart without his yes.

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

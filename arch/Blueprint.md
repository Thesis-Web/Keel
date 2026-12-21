# Keel · Blueprint

B1.1 Keel is a build stack made of three things: a web app, the handlers, and the workers the handlers run.  ← R1.1 R2.1 R2.6 R2.7
→ E3.1

B1.2 The web app is on the server that serves the ExNulla site, the droplet, at least for now.  ← R3.1
→ E1.7

B1.3 The web app is its own package: it runs independently of the code of the ExNulla site, and its page has the same feel as ExNulla and as Arch.  ← R3.1 R3.2
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the build stack is going to live on the page it runs independantly of the page code I would think ... I would think that it's basically it's own package so it's not putting strain on the page itself which doesn't have a backend... just my thoughts, but there might be a better way"
→ E1.2 E1.7

B1.4 The code of Keel is small: some runtime code, an array and some HTML. The majority of the build stack is LLMs and handlers, and the LLMs do 95% of the work.  ← R2.1 R3.3
→ E0.5 E1.2

B1.5 The router is runtime code. The orchestrator is the orch, an LLM under its handler: no code in Keel orchestrates a build.  ← R3.3 R1.14 R2.14
Context · BOT WORDS, the design of the seat: R3.3 names a router and an orchestrator and the prose does not say which is code. R1.14 has the LLMs be the orchestrator. Asked on 12-20 at 02:13, the owner did not choose between them: "I like correct the most correct way".
→ E0.4 E2.4

B1.6 The workers are on the machine of the user and run on the models of the user: Keel is the structure and the processes, and supplies no model.  ← R3.5 R1.10
→ E0.9

B1.7 A worker reaches the web app through an API, and builds whatever it builds on the machine of the user.  ← R3.5 R3.6
Context · OWNER WORDS, L39: "I think the model builds whatever it builds on the user's machine. I have never done it this way."
→ E3.2 E6.2

B1.8 A part of Keel runs on the machine of the user: it reaches the web app through the API, and it starts each headless there as an instance of its own, owned by no IDE and by no other headless.  ← R3.5 R4.2 R3.8
Context · BOT WORDS, the design of the seat, not in the prose: a page on a server cannot start a thing on the machine of the user unless something on that machine is there to start it. OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the user cannot use an ide that spins up the agents under it... we have used daemons, but as of late it seems we use sysctl or something and the instance of the headless is not owned by the ide the user is using... each instance of the headless is different instance so tokens context windows don't build on the ide nor on the headless workers... so how that happens from a web app I don't know"
→ E2.6 E4.1 E5.1

B1.9 Outside itself Keel connects to the Arch stack and to the GitHub, git or GitLab of the user.  ← R2.4 R2.3
→ E4.11

B1.10 Keel does not hold the persistent state of a build: the persistent state is in the architecture documents, and the provenance and the persistent memory for the models are between the Arch stack and the git.  ← R6.1 R6.2
→ E0.7

B1.11 No worker carries the build in its context: the context of a worker can be wiped over and over, and the workers keep on building.  ← R1.6
→ E3.4

B1.12 Keel is one of three components, with the Arch stack and the command center: Keel does its own job on its own, and so it could be a separate product.  ← R1.12 R1.11
→ E0.13

B1.13 Generally Keel connects to the Arch stack as it sits. To stand alone, an Arch reader can be part of the build: it takes the architecture documents of a user who is not using the Arch stack.  ← R8.11 R8.10 R2.19 (changed)
→ E4.10

B1.14 Without the Bridge, a build is started from the page of the build stack and stopped from it.  ← R8.8
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stop button is a good thing to have".
→ E4.9

B1.15 Keel takes the hydration and the blink from the Cortex system as an idea and a concept: none of the code that makes Cortex is in Keel.  ← R1.4
→ E0.6

B1.16 Keel does not use the Nexus orch, a deterministic runtime engine: it can always be added later.  ← R8.5
→ E0.6

B1.17 The cortex that the three components make is 100% driven by LLMs and does not do the same thing deterministically, so more LLMs have to be involved: in Keel the builder, the audit and the judge are put on every block, with the observer over them, because every LLM is a risk for drift, invention and hallucination.  ← R1.13 R2.8 R4.9
Context · BOT WORDS, the reading of the seat: the prose says more LLMs have to be involved (L21) and does not tie that to the roles; the tie is the seat's.
→ E7.3

B1.18 Keel is built as developmental tooling, one web app on one server. A Kubernetes stack or something like it is not in this design.  ← R1.15 R3.1
→ E0.5 E1.5

B1.19 Keel is built for the agentic workers, to work together on the project, and is generally operated by them, not by humans.  ← R1.5 R1.7
→ E3.3

B2.1 The web app: the page, the API the workers reach, and the router.  ← R2.1 R3.5 R3.3
Context · BOT WORDS: the router as code in the web app is the design of the seat; see the note on the router line in section 1.
→ E1.5 E2.2 E2.3 E2.4

B2.2 The page of the build stack: in the ExNulla environment, with the same feel as ExNulla and as Arch, with the shortcuts visible. It holds the button to start a build and a button to stop one.  ← R2.2 R3.2
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stop button is a good thing to have". The prose has "There can be" (L149).
→ E2.5

B2.3 There is not much to look at on the page of the build stack.  ← R8.9
→ E7.1

B2.4 The part of Keel on the machine of the user: it starts each headless there, and kills one when it is told to.  ← R3.5 R4.2 R3.55 (changed)
Context · BOT WORDS, the design of the seat, not in the prose: a page on a server cannot start a thing on the machine of the user unless something on that machine is there to start it. OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the user cannot use an ide that spins up the agents under it... we have used daemons, but as of late it seems we use sysctl or something and the instance of the headless is not owned by the ide the user is using... each instance of the headless is different instance so tokens context windows don't build on the ide nor on the headless workers... so how that happens from a web app I don't know"
→ E2.6 E2.7 E5.3

B2.5 The handler: a document that runs the LLM and handles it. The build stack is where all the handlers are.  ← R2.6 R3.7 R3.4
→ E2.9

B2.6 The base handlers that come with Keel: a builder, an audit, a judge, an observer and the orchs. They are the ones the owner typically uses; many different handlers can be built.  ← R2.8 R3.62
→ E0.11 E2.9

B2.7 The worker, which is the same thing as a headless: an LLM that is there to be controlled by a handler.  ← R2.7
→ E3.3

B2.8 The orch: the worker that orchestrates the runs. There are always two.  ← R2.14 R3.14 R3.15
→ E7.4

B2.9 The builder: the worker that builds the spec. A build has one, or sometimes two.  ← R2.9 R3.22
→ E7.14

B2.10 The audit: the worker that audits the commit before it is pushed and keeps everything in line from the side of the run.  ← R2.10 R3.31 R3.32 (changed)
→ E7.16

B2.11 The judge: the worker that judges the block live against the expected output and writes the verdict.  ← R2.11 R3.36 R3.38
→ E7.18

B2.12 The observer: the watchdog that watches over the entirety of the build, and the only one that stays alive for more than one turn.  ← R2.15 R3.44 R3.49
→ E7.20

B2.13 The sandbox: normally there has been one for the judge to test live in, so that the judge does not have to be wild on the machine. Whether Keel needs one is not decided, and none is designed in this blueprint.  ← R2.12 R3.43
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "I said we normally have a sandbox on my machince that the judge or the llm builds things in,,,, so in this situation I am not sure ... I would guess the judge needs to use his sandbox that he has,, but a headless doesn't have one of it's own.. so yeah.. I dunno... I don't even know if it's needed at all. I just know that is one of the things in the past we have used" OWNER WORDS, L137: "We normally have a sandbox for that in the build stack" and "That sandbox would probably live in the web app."
→ E0.12

B2.14 The atomic pin, as in the ExNulla site: every push makes a release of its own, named by the git commit it was built from, and one pointer says which release is live. Pushing live moves the pointer to the new release in one act; moving the pin back points it at the release before.  ← R2.13 R3.60 R3.61
Context · BOT WORDS: read from the git of the ExNulla site, as L157 says to: site/scripts/deploy-to-droplet.sh and .github/workflows/deploy.yml keep a folder for each release, named by the commit, and repoint one link named current. OWNER WORDS, L157: "I want to say it is a SHA-256 pin." OWNER WORDS, L77 and L107: "Generally we use atomic pins", "My builds use atomic pins".
→ E1.6 E1.8

B2.15 The link to the GitHub, git or GitLab of the user, set up by the user.  ← R2.3
→ E4.11

B2.16 The connection to the Arch stack: the sign-in of each role.  ← R2.4 R5.5
→ E3.10

B2.17 The sign-ins: handed to the first orch by the user at the start of a build.  ← R2.5
→ E3.10

B2.18 The gap and contra-diff log, which the builders can normally write; a build log is fine too.  ← R2.16 R3.28
→ E2.11

B2.19 The agents a user adds: custom agents, each with its own role and its own handler, beside the base handlers.  ← R2.17
→ E3.11

B2.20 A Keel setup: the handlers and the workers of one build type. There can be a different one for a website, software, tooling or a movie editor.  ← R3.64
→ E3.11

B2.21 The connection of the web app to the GitHub or the GitLab of a user: a GitHub app for GitHub, and for GitLab what GitLab gives for the same.  ← R2.18 R3.4 R2.3
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "I don't use gh much anymore , but the web apps should be able to be connected to a users gh and gl if possible so if that means building a gh app then now is the time I would think" BOT WORDS, the answer of the seat: yes, a GitHub app is how a web app on a server is given the repos of a user on GitHub; GitLab has no such app and gives an OAuth application or an access token; both are to be checked against their docs at the spec. Open: the prose has the workers commit and push from the machine of the user (R5.7); what the web app itself does on the git through this connection is not said.
→ E4.12

B2.22 The Arch reader: something a user can use to read their stack, but not edit it, off line, with the stack on their local machine. A user who is not using the Arch stack uploads their own architecture documents to it. It is built already, and a copy of it is part of Keel.  ← R2.19 (changed) R3.65
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "the arch reader is build and I think it's in downloads or in the exnulla page or servers somewhere. so you should be able to put a copy in there, and also it should have a git repo so it doesn't get lost... just call it arch-reader app" OWNER WORDS, chat 12-20 morning, asked which built thing it is: "i think it's 1 .. it's built and never used, I think 2 was one or the first ones. it's just something a user can use to read their stack but not edit it off line, so they can have their stack on their local machine." BOT WORDS: 1 was arch-read.mjs, the command-line reader of a stack; 2 was the reader HTML the editor exports.
→ E2.10

B2.23 An architect, who may be live in the build stack and can work in the Arch stack as the build goes. The Arch handler can be put in the build stack with the other handlers.  ← R2.20 R3.66 R3.4
Context · OWNER WORDS, chat 12-20 08:35, not yet in the prose: "the system is customizeable. I see though that we can put the arch handler in the builder stack also.. this way someone that wants to run full agentic through the build stack can start their arch from the bridge or command system (similar to a dash board...) <-- another build not this one." BOT WORDS: starting the architect from the Bridge belongs to the build of the Bridge, not to this one.
→ E7.23

B2.24 The learning on how to build agentic workers, and a library of workers that a user can add, are not designed in this blueprint.  ← R1.9 R1.8
Context · OWNER WORDS, L17: "We will probably have learning on how to build them, and we might end up with a library of workers that a user can add." OWNER WORDS, chat 12-20 02:30, not yet in the prose: ""learning and library"?????? halucination I think... I didn't say that.... I said maybe a marketplace???" BOT WORDS: the recording of 12-20 has "we'll probably have learning like how to build it" and "we might end up having a um Um like a library of workers that you could add"; the word marketplace is not in the recording. L17 is his to edit. OWNER WORDS, chat 12-20 08:35, not yet in the prose: "marketplace is a later version lets just get the system built first."
→ E0.12

B3.1 The name is written Keel. All caps is fine.  ← R1.2
→ E0.14

B3.2 The description, word for word: the build stack that steadies the ship for the build.  ← R1.3
→ E0.14

B3.3 The roles are named orch, builder, audit, judge and observer. Orch means orchestrator.  ← R2.14 R2.8
→ E0.14 E2.9

B3.4 Worker and headless are two names for the same thing. Handler and agentic handler are two names for the same thing; some people call it a wrapper.  ← R2.7 R3.7
→ E0.15

B3.5 Blink: one full turn. A full blink and a blink are the same thing.  ← R3.9
→ E0.15

B3.6 Hydrate: what a worker does when it starts its turn. It is how the worker gets on scope.  ← R3.10
→ E0.15

B3.7 Turn: for a builder, a hydration and an output; for an orch, hydrating the workers and seeing them through until that turn is done; for an observer, a section or 100,000 tokens.  ← R3.27 R3.18 R3.50
→ E0.15

B3.8 Block: whatever has to be built so that the judge has something to judge.  ← R6.8
→ E0.15

B3.9 Section: normally a full section of the spec, like S1, S2 or S3, often a component, a middleware, a front end or a piece of the back end. A section can be whatever the spec says.  ← R6.10
→ E0.15

B3.10 Promoted: an orch that sat idle, the twin of the live one, is promoted by the live one right before it dies.  ← R4.8
→ E0.15

B3.11 Handoff: what one LLM hands off to another LLM.  ← R6.11
→ E0.15

B3.12 State: where the build stands right now. Provenance: history and memory. Outcome: the product the work is supposed to build.  ← R6.4 R6.3 R6.5
→ E0.15

B3.13 The command center is called the Bridge.  ← R8.6 (changed)
→ E0.15

B3.14 The files of the Arch stack are named prose, outline, blueprint and engineering spec.  ← R5.11
→ E0.15

B3.15 Keel has a git: the repo is named Keel, and the files of Keel are kept in it.  ← R6.14 (changed)
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "repo Keel in git".
→ E1.1 E2.1

B3.16 Where the built code of a build lands, and the names of its files, are named in the blueprint and the spec the build is built off.  ← R6.12 R6.13
Context · BOT WORDS, the reading of the seat: "the blueprint and the spec" of L139 and L140 are read as those of the stack a build is built off. OWNER WORDS, L140: "In my builds it lands in my git repo."
→ E3.9

B3.17 The code of Keel is written in TypeScript, strict. The web app part uses whatever is needed for it to fit in the ExNulla site.  ← R6.14 (changed) R2.1 R3.2
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "ts strict or rust for keel, and then what ever is needed for the web app part to fit in the web site." BOT WORDS, the choice of the seat between his two: TypeScript strict, because the web app, its page and the part on the machine of the user can then be one language, and the ExNulla site already has TypeScript in it. Rust is his other word; it is his to overrule.
→ E1.3 E1.4

B3.18 The repo Keel holds: the web app with its page, the part of Keel on the machine of the user, the base handlers, one document for each role, and a copy of the arch-reader app.  ← R6.14 (changed) R2.1 R2.8 R2.19 (changed)
Context · BOT WORDS: this is the file tree by its parts. No folder name or file name is given, so none is written here; the spec names them.
→ E2.1 E2.9 E2.10

B3.19 The Arch reader is called the arch-reader app, and it has a git repo of its own.  ← R2.19 (changed)
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "also it should have a git repo so it doesn't get lost... just call it arch-reader app" BOT WORDS: the repo was made on the hub on 12-20, ~/repos/arch-reader-app, holding arch-read.mjs with its five versions as commits; it has no remote.
→ E2.10

B4.1 Every record a build needs to go on is in the Arch stack or in the git: the build stack does not really hold persistent state.  ← R6.1 R6.2
→ E0.7

B4.2 In the Arch stack: the prose, the outline, the blueprint and the engineering spec. Prose is law, the outline is law under the prose, the blueprint is law under the outline, and the engineering spec is the build sheet of the builders.  ← R5.11
→ E3.5

B4.3 In the spec: the hydration blocks. They are in the spec already.  ← R6.6
→ E3.6

B4.4 Every section and every line of the Arch stack is pinned together: a worker goes from one document to another by the pins, without having to read all of the documents.  ← R6.7
→ E3.5

B4.5 A block is named by a spec line number. A block is normally one line; sometimes it is six or ten lines built together, and sometimes a whole section.  ← R3.23 R6.9
→ E0.1

B4.6 The expected output: the judge has one, or more than one when it judges a block of more than one line.  ← R3.37
→ E3.6

B4.7 The verdict: one of five words, written by the judge: regression, progression, correct, superseded or wrong.  ← R3.39 R3.38
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the five words + writing the verdict and providense... the arch will adobt the Keel hanlders once they are built so everything will be the same." BOT WORDS: the Arch handler names pass, progress and fail as the verdicts in Arch today, and the provenance of the audit on R3.39 says the README of the Arch server lists a fourth, refused. So Arch has to be amended to take the five words; that is outside Keel.
→ E3.7

B4.8 Only correct is a full pass. Progression is progress, but not a full pass. Regression, superseded and wrong are fails.  ← R3.39 R3.19
Context · BOT WORDS, the reading of the seat: the five words of L106 set against "a fail, or was progress but not a full pass" of L108. L106 says superseded "is still wrong".
→ E3.7

B4.9 The provenance: written into the Arch stack by the audit, the judge and the architect. It says what was done wrong and why, and it is what the LLMs are hydrated with, so that they know they have done this before.  ← R5.8 R6.3 R4.18
→ E3.6

B4.10 The context: written by those that can write provenance, when there needs to be.  ← R3.12 R5.8
→ E3.6

B4.11 The mark that a block is complete: made on the spec lines of the block in the Arch stack when the verdict is correct, so that the workers know that part is done and which block is up. It is atomic: it cannot be gone back on and adjusted.  ← R4.12 R4.13
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "somehow the spec file needs a line or lines to be marked complete by the llm so that they know that part is done and the next line, lines, block or section is up ... so this might take an amendment to the stack ... atomic is hard for the llm to back track and fake, compared to a tick box that they can go back and adjust, we have used atomic push pins with sha256 and checkpoint index before" BOT WORDS: "the Arch stack is indexed" and "the pin is pushed in the Arch" of L68 and L69 are read as this mark. It needs an amendment to Arch, which is outside Keel; the proposal of the seat is in Downloads, KEEL-ARCH-AMENDMENT-PROPOSAL-2026-12-20.md.
→ E3.8

B4.12 In the git: the outcome of every turn, committed and pushed. It sits there in git, and it is brought back from git for the judge.  ← R4.27
Context · OWNER WORDS, L141: "I would keep the outcome of a turn in git." and "Maybe there is a better way."
→ E3.9 E6.4

B4.13 In the git: the pin of the build, an atomic pin where atomic pins are used, as they generally are.  ← R2.13 R4.13
→ E3.9

B4.14 In the build stack, and committed to git: the gap and contra-diff log, and a build log when there is one.  ← R3.28 R3.29
→ E2.11

B4.15 The sign-ins: held in the handler of the orch, and not put in durable memory.  ← R4.4 R5.6
Context · BOT WORDS, the reading of the seat: "durable memory" is read as the Arch stack, the git and the logs; the sign-ins are written in none of them.
→ E0.10

B4.16 The state of a build is read from the Arch stack and the git: the block it is on, and the provenance and the verdicts on that block.  ← R6.4 R6.2 R3.58
→ E3.5

B4.17 The handoffs: from the orch to the other orch, and from the observer to the idle orch. There is no handoff between the workers.  ← R6.11 R4.13 R4.20 R3.11
→ E3.12

B4.18 What a turn leaves behind and what a finished build leaves behind are whatever the blueprint and the spec say.  ← R6.12
→ E3.9

B4.19 The outcome of a build is derived from the prose, the outline, the blueprint and the engineering spec: nothing is built off spec.  ← R6.5 R5.9
→ E0.2

B5.1 The page, to the user: a button that spins up the first orch.  ← R4.2 R2.2
→ E4.8 E6.1

B5.2 The page, to the user: a button that stops the build.  ← R8.8 R2.2
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stop button is a good thing to have". The prose has "There can be" (L149).
→ E4.9 E6.1

B5.3 The user, to the first orch: the sign-ins, when the user starts the build.  ← R4.4
→ E3.10 E5.6

B5.4 The worker, to the web app: the API.  ← R3.5
→ E2.3 E3.1 E6.2

B5.5 The web app, to the machine of the user: when an orch asks through the API, the part of Keel on that machine starts a headless with the handler and the hydration the orch names.  ← R3.5 R3.15
Context · BOT WORDS, the design of the seat, not in the prose: a page on a server cannot start a thing on the machine of the user unless something on that machine is there to start it. OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the user cannot use an ide that spins up the agents under it... we have used daemons, but as of late it seems we use sysctl or something and the instance of the headless is not owned by the ide the user is using... each instance of the headless is different instance so tokens context windows don't build on the ide nor on the headless workers... so how that happens from a web app I don't know"
→ E2.7 E4.1 E4.2 E5.2

B5.6 An MCP adapter over the API: it gives a headless the calls of the API as tools, so that a headless that is not free to run commands can still reach the web app.  ← R3.6 R3.5 R5.2
Context · OWNER WORDS, L39: "We might need an MCP adapter, or something like it, to let it link to a browser." OWNER WORDS, chat 12-20 02:30, not yet in the prose: "mcp adapter if needed, and api can't do it or mcp is better?" BOT WORDS, the answer of the seat: the API can do all of it and stays the one door. But a headless reaches an API only by running a command, and a headless that is run tight may not (R5.2, R5.3). An MCP adapter is a thin layer over the same API that hands the headless a fixed set of tools and nothing else. So it is needed for the tight case, and the seat puts it in the first version.
→ E2.8 E7.2

B5.7 Worker to worker: a flag or a nudge, carried by the router. A worker can talk out; the workers generally do not talk back and forth with each other directly.  ← R4.19 R3.13 R3.3
Context · BOT WORDS, the design of the seat: the prose does not say how a worker talks out or how a nudge is carried. OWNER WORDS, the recording of 12-20, not in the prose: "They can talk out right ... well I don't know how that works that that'll be on y'all".
→ E2.4 E3.4 E4.5 E4.6

B5.8 Each role, to the Arch stack: its own sign-in. The builder, the judge, the audit and whoever else sign in to Arch, and agents that are added are signed in to Arch.  ← R5.5
→ E4.10

B5.9 The workers go straight to the Arch stack as it sits, and build off it as it is designed to be built off.  ← R8.11 R2.4
→ E4.10 E6.3

B5.10 The builder, from the Arch stack: the spec line number that is its block, the hydration block there, and whatever the pins lead to.  ← R3.23 R3.24 R6.6
→ E7.14

B5.11 The judge, from the Arch stack: the expected output. The judge, to the Arch stack: the verdict, and provenance if it needs to.  ← R3.37 R3.38 R3.42
→ E7.18

B5.12 The audit, to the Arch stack: provenance, when it finds something.  ← R3.33 R5.8
→ E7.16

B5.13 The orch, from the Arch stack: the block that is up, and the provenance and the verdicts on a block that has to be run again.  ← R3.17 R4.16 R4.12
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "sees the whole turn through and starts the next builder because the orch knows the next block that needs to be served whether it was indexed or a rehydration with providense and verdict... then it hands off and dies"
→ E7.5

B5.14 The architect, to the Arch stack: working in it as the build goes, and writing provenance and context.  ← R3.66 R5.8
→ E7.23

B5.15 The builder, to the git: the commit.  ← R3.26
→ E1.9

B5.16 The audit, to the git: the push, after it passes the commit.  ← R4.10 (changed) R3.30 (changed)
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." The prose still has it otherwise: L108 the orch moves the pin back, L135 the builders push and roll back.
→ E1.9

B5.17 The judge, to the git: bringing the outcome back to run it live, and, with atomic pins, moving the pin back when the build fails live testing. The orch can move the pin back too.  ← R4.27 R4.15 R3.19 R3.30 (changed)
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." The prose still has it otherwise: L108 the orch moves the pin back, L135 the builders push and roll back.
→ E1.9

B5.18 The link to the git and the creds are set up by the user: an SSH alias, or the APIs of GitHub and GitLab; git is on the local machine.  ← R2.3 R5.7
→ E1.1

B5.19 The observer, to the others: the observer is the one that normally talks to the others. It tells the judge and the audit that they have a problem to check out, it nudges whoever was not nudged, and it notifies the orch.  ← R3.53 R3.45 R3.52 R3.54
→ E4.5

B5.20 The audit, to the judge: a nudge, not very often, when the observer has nudged the audit about something that is the job of the judge. The judge does not need to talk back: it does it, or writes in the provenance that it was done or did not need to be done.  ← R3.34 R3.41
→ E4.6

B5.21 The observer or the orch, to the person: there is a problem, we cannot pass this segment.  ← R5.1
→ E6.1

B5.22 Keel, to the Bridge: the token counts and what is going on in the build stack, so that from the Bridge the person can see that somebody is over budget or that something is wrong in the build.  ← R8.6 (changed) R7.6
→ E4.7 E6.5

B5.23 The Bridge, to Keel: starting a build, a stop button there can be, and a button to go to the build stack, which should not really be needed if everything is going well.  ← R8.8 R8.7
→ E6.5

B5.24 The user, to the Arch reader: uploading their own architecture documents.  ← R3.65
→ E4.13

B5.25 The user, to Keel: adding agents, and adjusting the process in the build stack so that it is customized to them or to that build.  ← R2.17 R3.63
→ E0.11

B6.1 Keel runs nothing until it is started.  ← R4.1
→ E5.1

B6.2 The user says go: the user spins up the first orch, from the command center or with the button on the build stack, and hands it the sign-ins.  ← R4.2 R4.4
→ E4.8 E5.6

B6.3 The build starts from the live spec stack, up in its environment, not from loose documents.  ← R4.3
→ E6.3

B6.4 A user could start Keel and have it wait for the Arch stack to be ratified, and then it takes off.  ← R4.5
Context · OWNER WORDS, L46: "It is a fair thing to have" and "That is not how I do it: I oversee my architecture by hand". OWNER WORDS, chat 12-20 08:35, not yet in the prose: asked whether this is in the first version: "the system is customizeable."
→ E7.23

B6.5 The first orch puts the sign-ins in its handler.  ← R4.4
→ E7.4

B6.6 The first thing the first orch does is start the second orch, which hydrates on its handler and then sits idle.  ← R4.6
→ E7.4

B6.7 Next the first orch spins up the first observer and hydrates it with the handler of the observer.  ← R4.21 R4.20
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: asked who spins up the first observer of a build, he answered "The first orch".
→ E7.4

B6.8 Then the first orch starts the build: it spins up the builder of the first block.  ← R4.7 R4.9
→ E7.4

B6.9 The orch decides how much is a block, line by line where it can, and what the builder has to be hydrated on so that it can complete a build to an expected output that can pass.  ← R3.17 R6.9
→ E7.5

B6.10 The orch gives every new headless the handler it is supposed to have, and whatever little hydration it needs to understand what it is supposed to do; the handler handles most of that.  ← R3.15 R3.16
→ E4.2

B6.11 The builder is hydrated on a spec line number: it goes to Arch, hydrates on that line, looks things up only through the pins, builds its block, commits it to git, and dies.  ← R3.23 R3.24 R3.26 R3.9
→ E7.14

B6.12 As soon as the block is committed, the orch hydrates the audit and the judge.  ← R4.9 R3.31
→ E7.6

B6.13 The audit goes first: it audits the commit before it is pushed, and looks for whether the commit is set up to pass the git: Prettier, lint, whatever it needs to pass the git.  ← R3.31 R7.1 (changed) R7.2
→ E1.4

B6.14 If the audit passes the commit, the audit pushes it to git.  ← R4.10 (changed)
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." The prose still has it otherwise: L108 the orch moves the pin back, L135 the builders push and roll back.
→ E7.16

B6.15 If the audit does not pass the commit, it writes provenance that says what was done wrong and why, nothing is pushed, and the block is run again.  ← R3.33 R4.18 R4.16
Context · BOT WORDS, the reading of the seat: the prose has the audit pass the commit (L63) and does not say what follows when it does not.
→ E7.16

B6.16 The judge brings the pushed outcome back from git and runs it live.  ← R4.11 R4.27
→ E7.18

B6.17 The judge judges the block against the expected output, writes the verdict, and writes provenance if it needs to; its job ends there.  ← R3.36 R3.38 R3.42
→ E7.18

B6.18 Where the current state and the proposed one differ, the judge decides which one wins: which is progression and which is regression.  ← R3.40
→ E7.19

B6.19 The audit stays alive until the judge is done with its verdict and its provenance: it makes sure the judge did its thing, and then the audit dies.  ← R3.32 (changed) R4.10 (changed) R3.35
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "audit dies after the judege is done with verdict and providense,, this will save tokens on the observer so it doesn't have to the audits job." The prose still has the audit die at the push (L63).
→ E7.17

B6.20 On correct: the block is marked complete in the Arch stack, the pin is pushed in the Arch and in the git if that has not been done already, and the build goes to the next block.  ← R4.12 R4.13
Context · BOT WORDS: the mark is the reading of the seat of "the Arch stack is indexed"; see the line about the mark in section 4. It waits on an amendment to Arch.
→ E7.7

B6.21 On any other verdict, with atomic pins: the judge moves the pin back, or the orch does, and the same block is up again.  ← R3.19 R4.15
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." The prose still has it otherwise: L108 the orch moves the pin back, L135 the builders push and roll back.
→ E7.8

B6.22 The orch then spins up the next builder: on the next block, or, when the block has to be run again, a new builder on the same block, hydrated with the provenance and the verdicts, so that it knows what went wrong and what not to do.  ← R4.14 R4.16
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "sees the whole turn through and starts the next builder because the orch knows the next block that needs to be served whether it was indexed or a rehydration with providense and verdict... then it hands off and dies"
→ E7.8

B6.23 Then the orch hands off to the other orch, promotes it, and dies.  ← R4.13 R4.8 R4.14
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "sees the whole turn through and starts the next builder because the orch knows the next block that needs to be served whether it was indexed or a rehydration with providense and verdict... then it hands off and dies"
→ E7.9

B6.24 The promoted orch first spins up another orch, which sits and waits. Then it sees the turn through: the builder the orch before it spun up, then the audit and the judge.  ← R4.7 R4.14 R3.18
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "sees the whole turn through and starts the next builder because the orch knows the next block that needs to be served whether it was indexed or a rehydration with providense and verdict... then it hands off and dies"
→ E7.9

B6.25 Each further failure of a block adds provenance and verdicts for the next builder, which has to be hydrated differently or try something different. No number of passes is fixed.  ← R4.17
Context · OWNER WORDS, L93: "Four or five passes are not unheard of". BOT WORDS: the prose gives no limit, so none is written.
→ E7.8

B6.26 When the builder does not have enough hydration to build the block, the spec is adjusted in the Arch stack so that it does; sometimes the adjusting is just the verdict and the provenance.  ← R4.18
→ E7.15

B6.27 Nothing is on timers: each one that finishes nudges the next, or leaves a flag, and all of it happens as fast as LLMs go.  ← R4.19
→ E0.8

B6.28 The observer watches the processes of every turn while it is alive, and it has to say what it sees before the workers of that turn die.  ← R3.44 R3.48 R3.45
→ E4.4 E5.4

B6.29 The turn of an observer ends with its section, or at about 100,000 tokens when the section is not over by then.  ← R3.50
Context · OWNER WORDS, chat 12-20 08:35, not yet in the prose: asked what the observer does when its section ends before 100,000 tokens, he answered "this is in prose already L119". BOT WORDS: read as: at the end of its section the observer hands off as L119 has it.
→ E7.21

B6.30 When the observer hits 100,000 tokens, or its section ends, it hands off to the idle orch while that orch is idle, and dies; that orch spins up a new observer and hydrates it with the handoff and the handler of the observer.  ← R4.20 R3.50
Context · OWNER WORDS, chat 12-20 08:35, not yet in the prose: asked what the observer does when its section ends before 100,000 tokens, he answered "this is in prose already L119". BOT WORDS: read as: at the end of its section the observer hands off as L119 has it.
→ E7.11

B6.31 An observer never dies in the middle of a turn: it outlives the builder, the audit, the orch and the judge of that turn, even when that takes it a little past 100,000 tokens.  ← R3.51
→ E7.21

B6.32 After the first observer, an orch hydrates an observer only when an observer handed off to it, never on every turn.  ← R4.21
→ E7.11

B6.33 A process the user adjusted can be a 15 agent build, a 50 agent build or a 100 agent build: the orch spins up the agents the user added, each with its own handler.  ← R3.63 R2.17 R3.15
→ E0.11

B6.34 A turn takes as long as its block: easy turns are fast and hard turns are slow, and a big block of ten or fifteen lines built together is a lot slower than one easy line.  ← R8.14
→ E7.6

B6.35 A build can be stopped. The best time to stop it is right after the orch has spun up the other orch.  ← R4.24 R4.25
Context · BOT WORDS, open: R4.25 says nobody is alive at that time except the two orchs and the observer, all idle. By the words of the owner on the loop (chat 12-20 02:00) a builder is alive then. L147 is his to edit.
→ E7.12

B6.36 A stop in the middle of a turn either waits until the builder or the judge is done, or, in an emergency, stops in the middle and loses whatever was in the middle.  ← R4.24 R4.26
→ E4.9 E5.5

B7.1 A build relies on the Arch stack: if Arch cannot be reached, nothing can be built, unless there is a copy of the files of the Arch stack and an Arch reader to load them into.  ← R8.12
→ E4.13

B7.2 If the build stack and Arch are both web apps on the same server, then when Arch is down the build stack is probably down too.  ← R8.13 R3.1
→ E1.7

B7.3 A build relies on the models the user pays for: when the usage limit of the model is hit, the build freezes.  ← R1.10 R4.23
→ E3.11 E5.2

B7.4 A build relies on the link to the git of the user and on the creds the user set up.  ← R2.3 R5.7
→ E4.11 E6.4

B7.5 Every worker relies on an orch for its handler and its hydration.  ← R3.15
→ E4.2

B7.6 The builder relies on the spec: the engineering spec is its file, and the hydration block and the pins have to be enough to build the block.  ← R3.22 R6.6 R6.7 R4.18
→ E7.15

B7.7 The audit relies on the commit. The push relies on the audit. The judge relies on the push and on the expected output.  ← R3.31 R4.10 (changed) R4.11 R3.37
→ E7.6

B7.8 The next block relies on the build passing the expected output.  ← R4.12
→ E7.7

B7.9 A block that is run again relies on the provenance and the verdicts of the tries before it.  ← R4.16 R6.3
→ E7.8

B7.10 The build going on relies on somebody being alive: the two orchs, and behind them the observer, which keeps the build going if all the orchs are dead.  ← R3.14 R3.58
→ E7.9

B7.11 The observer relies on its pre-written handler, which is correct because of this spec stack; if somebody changes it, that is their problem.  ← R3.59
→ E7.21

B7.12 Keel relies on neither the Bridge nor Pulse: it is not built just to run them.  ← R8.2 R1.12
→ E0.13

B7.13 The Bridge relies on Keel for the token counts and for what is going on in the build stack.  ← R8.6 (changed) R7.6
→ E4.7

B7.14 The pieces of Keel are built in the order of section 2 of the outline, each one needing only the pieces before it.  ← R2.1
Context · BOT WORDS: the order is the seat's (the note on R2.1); the prose gives no build order.
→ E0.1

B7.15 What a build burns relies on its workers: builders normally burn the most tokens, followed closely by the judge and the observer, and observers burn a lot in a 10 or 15 agent build.  ← R8.15
→ E7.21

B7.16 How many observers a build has relies on the build: a very simple build might have only one, and a very complicated build might have 500 through its course.  ← R8.16
→ E7.21

B8.1 The Arch stack governs: what each role may touch on the machine, what must be kept apart and what may leave the machine are read from the Arch stack, and Keel sets none of it. If it is not in there, it should be.  ← R5.4 (changed)
→ E6.3

B8.2 What a role reads and writes in the Arch stack is held by its own sign-in to Arch.  ← R5.5
Context · BOT WORDS, the reading of the seat of "Each role signs in to Arch" (L48).
→ E4.10

B8.3 A role is held to its job by its handler: a worker cannot do the job of somebody else.  ← R2.6 R3.7 R5.10
→ E7.3

B8.4 The observer makes sure the workers are doing what they are supposed to be doing, and says something when it sees something wrong that something else did not catch.  ← R3.57 R3.45
→ E7.20

B8.5 The observer acts when something is wrong: it is not written as an observer whose whole job is to look.  ← R3.47
→ E7.20

B8.6 The builder builds only the spec: it reads what it is handed and goes through the pins, never the entire documents and never the entire spec document. A worker cannot build off spec.  ← R3.22 R3.24 R5.9
→ E7.14

B8.7 The builder may use whatever it has to out in the world, tools and so on, to build the thing. It may not go rummaging around in all the files or in the git.  ← R3.25
→ E7.14

B8.8 The observer may catch a builder going to a drive it is not supposed to go to, or trying to source data in a database.  ← R3.56
→ E7.20

B8.9 The orch spins up the workers. The user spins up only the first orch. The observer spins up an orch only if all the orchs are dead.  ← R3.15 R4.2 R3.58
→ E7.10

B8.10 The orch tells the workers what they are supposed to be doing and designs the run.  ← R3.16
→ E7.5

B8.11 Who commits and who pushes on a build is part of the Arch stack and how the spec is written. The base process is: the builder commits, the audit pushes, and the judge moves the pin back.  ← R5.12 R3.30 (changed)
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." The prose still has it otherwise: L108 the orch moves the pin back, L135 the builders push and roll back.
→ E1.9

B8.12 The verdict is written by the judge. The job of the audit ends at the git, and at writing provenance if it needs to; the job of the judge ends at the verdict, and at provenance if it needs to.  ← R3.38 R3.35 R3.42
→ E7.17

B8.13 Provenance and context in the Arch stack are written by the audit, the architect and the judge. The builders write in the gap and contra-diff log.  ← R5.8 R3.28
→ E2.11

B8.14 A worker gets one turn: as soon as it is done, it dies; while it is alive it can be idle, but it can never take another hydration. A worker cannot live forever.  ← R3.8 R5.10
→ E5.4 E7.3

B8.15 A worker that stays alive too long, does not die after its turn or does not do what it is supposed to do is off the ranch: the observer tells the orch, and the orch has it killed.  ← R3.55 (changed) R5.9
Context · BOT WORDS, the reading of the seat: L124 says the worker has to be killed and does not say who kills it. The seat reads it as the orch, as in L123, where the observer notifies and the orch acts.
→ E4.3

B8.16 The person acts only at the start, or when the observer or the orch goes to the person with a problem.  ← R5.1
→ E7.13

B8.17 How free a headless is to run commands is set by the user. The tighter the user runs them, the more the user has to be involved, with an IDE watching, to answer their questions.  ← R5.2 R5.3
Context · OWNER WORDS, L132: "Mine run with dangerously bypass permissions on, or Codex YOLO, because I handle most of my governance through the stack."
→ E3.11

B8.18 In theory the orch and the observer are stationary: the orch does not move around a lot. It goes to the handlers, to the spec stack and to the headless workers it spun up, and its paths are simpler than those of the builder, the audit and the judge.  ← R3.21
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stationary they don't run like a runner.. I would think that that the observer might run more.. stationary means that the orch doesn't move around alot. it goes to the handlers files, and the spec stack and to the spun up headless workers.. where as the builder, audit, judge all have things that require reading, maybe writing, going to git, calling git, testing and things... the orch has a very busy job, but it's paths are simler than the other agents... is all I was saying."
→ E7.10

B8.19 An agent a user adds has its own role and its own handler, and is signed in to Arch.  ← R2.17 R5.5
→ E7.10

B9.1 A pushed build fails live testing: with atomic pins, its pin is moved back, and the block is run again.  ← R4.15 R3.60
→ E7.8

B9.2 A builder did not build the block correctly: that builder dies, and a new builder is spun up and handed the same block again, with the provenance and the verdicts.  ← R4.16
→ E7.8

B9.3 Somebody dies a death that was not planned: the observer sees it and notifies the orch, and the orch spins up whoever died. This is not seen very often.  ← R3.54 R3.20
→ E4.4

B9.4 The live orch dies before it promoted its twin: the observer notifies the other orch, which is alive to keep the build going and spins up another orch.  ← R3.54 R3.14 R4.7
Context · BOT WORDS, the reading of the seat: R4.8 has the live orch promote its twin right before it dies; the prose does not give the case where it dies without doing so.
→ E7.22

B9.5 All the orchs are dead: the observer keeps the build going. It spins up an orch and hydrates it enough to know what block it is on, and that orch handles the next block.  ← R3.58
→ E7.22

B9.6 Somebody does not nudge somebody: the observer catches it and nudges him: it is your turn.  ← R3.52
→ E7.20

B9.7 A worker goes rogue: it has to be killed, and whatever is in that turn may be lost, because nothing in that turn can be trusted.  ← R4.22 R3.55 (changed)
→ E4.3 E5.5

B9.8 A judge passed something that should not have been passed, or an audit did not catch something, so that the git failed and it was still pushed: the observer catches it and tells the judge and the audit that they have a problem to check out.  ← R3.46 R3.45
→ E7.20

B9.9 The usage limit of the model is hit in the middle of a turn: the build freezes, and when one model is used for everything, everybody dies. Arch and git do not lose it, so the build is not lost; it waits for the limit to come back.  ← R4.23
→ E7.13

B9.10 After a freeze or a stop, the build goes on from where it stands in the Arch stack and the git, when it is started again.  ← R4.23 R4.1 R6.2
Context · BOT WORDS, the reading of the seat: the prose says the build waits for the limit to come back and does not say who starts it again. With everybody dead, and Keel running only when it is started (R4.1), the seat reads it as the user.
→ E5.6

B9.11 Arch cannot be reached in the middle of a build: the build cannot go on until Arch is back, or until a copy of the files of the Arch stack is loaded into an Arch reader.  ← R8.12
→ E4.13

B9.12 A builder is stopped in the middle of a turn: what it was working on is most of the time no good, and the user eats that.  ← R4.24 R4.26
→ E4.9

B9.13 A segment cannot be passed: the observer or the orch goes to the person and says so.  ← R5.1
→ E7.13

B9.14 A version of Keel that went live is bad: Keel is pinned back atomically.  ← R7.3
→ E1.8

B9.15 A failed turn leaves no stray orphan files: the outcome of a turn is in git, so the build keeps its tree and its process.  ← R4.27
→ E3.9

B10.1 Before a build starts: the user says go.  ← R4.2 R4.1
→ E4.8

B10.2 Before a push: the audit has passed the commit as set up to pass the git.  ← R7.1 (changed) R3.31
→ E1.4 E8.1

B10.3 Before a verdict: the judge has run the pushed build live. The judge and the audit may go in either order as long as the judge really judges it live; the base process puts the audit first, because a judge that goes before the audit forgets to test it live.  ← R7.2 R4.11 R3.36
→ E0.11 E8.1

B10.4 Before the next block: the build does what it is supposed to do and passes the expected output.  ← R4.12 R3.36
→ E8.1

B10.5 Before the audit dies: it has made sure the judge did its thing.  ← R3.32 (changed)
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "audit dies after the judege is done with verdict and providense,, this will save tokens on the observer so it doesn't have to the audits job." The prose still has the audit die at the push (L63).
→ E7.17

B10.6 Over every gate stands the observer, for a workaround, a skipped spec line, a passed turn that was wrong, anything that is cheated, not wired or not observed live.  ← R3.45
→ E8.2

B10.7 Keel itself goes live with atomic pins, from its own git.  ← R7.3 R6.14 (changed)
→ E1.6

B10.8 There is no trial stack for Keel: a build is run, and the friction is dealt with and fixed.  ← R7.4
→ E0.3

B10.9 Keel is not tried with a fake headless: faking live is a workaround. Keel is built live.  ← R7.5
→ E0.3

B10.10 Keel is done when it is a build stack that can build a spec file and get an output that is correct and finished.  ← R1.16
→ E8.3

B10.11 The first version is built, and the work goes on from there.  ← R8.4
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: in the first version by his words: a copy of the Arch reader, the connection to GitHub and GitLab ("if that means building a gh app then now is the time"), the stop button, and the MCP adapter "if needed". OWNER WORDS, chat 12-20 08:35, not yet in the prose: on a live architect and on waiting for the Arch stack to be ratified: "the system is customizeable. I see though that we can put the arch handler in the builder stack also.. this way someone that wants to run full agentic through the build stack can start their arch from the bridge or command system (similar to a dash board...) <-- another build not this one." And: "marketplace is a later version lets just get the system built first."
→ E0.2

B10.12 Keel is built first; then the Bridge or Pulse is built.  ← R8.1
→ E0.13

B10.13 Nothing in this blueprint is built on the earlier line about the hand-done audit handlers and Pulse: that line is wrong.  ← R8.3
→ E0.13

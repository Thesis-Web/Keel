# Keel · Outline

R1.1 Keel is a build stack: it handles the build and it orchestrates the build.  ← L1 L3 L7
→ B1.1

R1.2 Its name is written Keel, K-E-E-L; all caps is fine.  ← L5
→ B3.1

R1.3 Its description is: the build stack that steadies the ship for the build.  ← L6
→ B3.2

R1.4 Keel is basically the hydration and the blink from the Cortex system, done all by LLM handlers: the idea and the concept of them, not the actual code that makes Cortex.  ← L4
→ B1.15

R1.5 Keel is for the agentic workers: it is the stack that allows them to work together on the project.  ← L10
→ B1.19

R1.6 Keel allows the workers to be headless and context irrelevant: their context can be wiped over and over and they keep on building.  ← L11
→ B1.11

R1.7 Keel is generally operated by agentic workers, not by humans.  ← L12
→ B1.19

R1.8 What is being built is a framework and a structure, so that people who do not know how to build agentic workers have somewhere to go to build them and learn how.  ← L17
→ B2.24

R1.9 There will probably be learning on how to build agentic workers, and there might end up being a library of workers that a user can add.  ← L17
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: ""learning and library"?????? halucination I think... I didn't say that.... I said maybe a marketplace???" BOT WORDS: the recording of 12-20 has "we'll probably have learning like how to build it" and "we might end up having a um Um like a library of workers that you could add"; the word marketplace is not in the recording. L17 is his to edit. OWNER WORDS, chat 12-20 08:35, not yet in the prose: "marketplace is a later version lets just get the system built first."
→ B2.24

R1.10 The models are not supplied: the user pays for the models, and what is supplied is just the structure and the processes.  ← L18
→ B1.6 B7.3

R1.11 Keel could be a separate product.  ← L3
→ B1.12

R1.12 Keel is one of three components, with the Arch stack and the command center: each can do its own job on its own, and together the three basically make the Cortex.  ← L20
→ B1.12 B7.12

R1.13 That cortex is 100% driven by LLMs, which is not how Cortex was designed to be built: it will work, but it will not do the same thing deterministically, so more LLMs have to be involved, and every LLM is a risk for drift, invention and hallucination.  ← L21
→ B1.17

R1.14 When LLMs do everything, not as many deterministic runtimes, packages and components are needed, because the LLMs can be the orchestrator, the compilers and the builders.  ← L22
→ B1.5

R1.15 Right now Keel is developmental tooling, to see if anybody wants to use it; if a lot of people use it, it might become a Kubernetes stack or something like it.  ← L35
→ B1.18

R1.16 Done looks like a build stack that can build a spec file and get an output that is correct and finished.  ← L159
→ B10.10

R2.1 The web app: some runtime code, an array and some HTML.  ← L34 L37
Context · BOT WORDS: the order of this section is the seat's build order, each piece needing only the pieces above it. The prose gives no build order.
→ B1.1 B1.4 B2.1 B3.17 B3.18 B7.14

R2.2 The page of the build stack, with its button to start a build; there can be a button on it to stop one.  ← L36 L44 L149
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stop button is a good thing to have". The prose has "There can be" (L149).
→ B2.2 B5.1 B5.2

R2.3 The link to the user's GitHub, git or GitLab.  ← L135 L135
→ B1.9 B2.15 B2.21 B5.18 B7.4

R2.4 The connection to the Arch stack.  ← L29
→ B1.9 B2.16 B5.9

R2.5 The sign-ins, handed to the first orch at the start of a build.  ← L47
→ B2.17

R2.6 The handler: a document that runs the LLM.  ← L170
→ B1.1 B2.5 B8.3

R2.7 The worker, which is the same thing as a headless: an LLM that is there to be controlled by a handler.  ← L169
→ B1.1 B2.7 B3.4

R2.8 The base handlers: a builder, an audit, a judge, an observer and the orchs.  ← L13 L14 L3
→ B1.17 B2.6 B3.3 B3.18

R2.9 The builder, or sometimes two.  ← L13
→ B2.9

R2.10 The audit.  ← L13
→ B2.10

R2.11 The judge.  ← L13
→ B2.11

R2.12 The sandbox for the judge to test live in, which the build stack normally has.  ← L137
→ B2.13

R2.13 The atomic pin, generally used in the git.  ← L77 L107
→ B2.14 B4.13

R2.14 The two orchs; orch means orchestrator.  ← L13 L168
→ B1.5 B2.8 B3.3

R2.15 The observer.  ← L13
→ B2.12

R2.16 The gap and contra-diff log; a build log is fine too.  ← L94 L95
→ B2.18

R2.17 The agents a user adds: custom agents with their own roles and their own handlers.  ← L14
→ B2.19 B5.25 B6.33 B8.19

R2.18 The GitHub apps, if the user wants to use a GitHub app.  ← L8
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "I don't use gh much anymore , but the web apps should be able to be connected to a users gh and gl if possible so if that means building a gh app then now is the time I would think"
→ B2.21

R2.19 The Arch reader, which can be part of the build so that the build stack can stand alone.  ← L28
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "the arch reader is build and I think it's in downloads or in the exnulla page or servers somewhere. so you should be able to put a copy in there, and also it should have a git repo so it doesn't get lost... just call it arch-reader app" OWNER WORDS, chat 12-20 morning, asked which built thing it is: "i think it's 1 .. it's built and never used, I think 2 was one or the first ones. it's just something a user can use to read their stack but not edit it off line, so they can have their stack on their local machine." BOT WORDS: 1 was arch-read.mjs, the command-line reader of a stack; 2 was the reader HTML the editor exports.
→ B1.13 B2.22 B3.18 B3.19

R2.20 An architect, who may be live in the build stack.  ← L97
Context · OWNER WORDS, chat 12-20 08:35, not yet in the prose: "the system is customizeable. I see though that we can put the arch handler in the builder stack also.. this way someone that wants to run full agentic through the build stack can start their arch from the bridge or command system (similar to a dash board...) <-- another build not this one."
→ B2.23

R3.1 The build stack lives in the ExNulla system: it is a web app on the server that serves the ExNulla site, which is the droplet, at least for now.  ← L34
→ B1.2 B1.3 B1.18 B7.2

R3.2 The page of the build stack is in the ExNulla environment, with the same feel as ExNulla and the same feel as Arch, with the shortcuts visible.  ← L36
→ B1.3 B2.2 B3.17

R3.3 The build stack is a very simple build: a bunch of LLM handlers, and basically a router and an orchestrator. It is not a lot of code: the majority of it is LLMs and handlers, the LLMs do 95% of the work, and it is all in their handlers.  ← L37 L38
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the build stack is going to live on the page it runs independantly of the page code I would think ... I would think that it's basically it's own package so it's not putting strain on the page itself which doesn't have a backend... just my thoughts, but there might be a better way than the way I am thinking, I like correct the most correct way" BOT WORDS, open: L38 says "basically a router and an orchestrator" of the build. The prose does not say whether that router and that orchestrator are code or LLMs under handlers, and he did not choose.
→ B1.4 B1.5 B2.1 B5.7

R3.4 The build stack is where all the handlers are, the GitHub apps, and all of the things that allow you to build agentically.  ← L8
→ B2.5 B2.21 B2.23

R3.5 The model lives on the user's machine and reaches the web app through an API.  ← L39
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the user cannot use an ide that spins up the agents under it... we have used daemons, but as of late it seems we use sysctl or something and the instance of the headless is not owned by the ide the user is using... each instance of the headless is different instance so tokens context windows don't build on the ide nor on the headless workers... so how that happens from a web app I don't know... so I dunno the "correct" way to handle it." BOT WORDS, open: the prose does not say what starts a headless on the machine of the user from the web app.
→ B1.6 B1.7 B1.8 B2.1 B2.4 B5.4 B5.5 B5.6

R3.6 The model builds whatever it builds on the user's machine; an MCP adapter, or something like it, might be needed to let it link to a browser.  ← L39 L39
Context · OWNER WORDS, L39: "I think" and "I have never done it this way." OWNER WORDS, chat 12-20 02:30, not yet in the prose: "mcp adapter if needed, and api can't do it or mcp is better?"
→ B1.7 B5.6

R3.7 A handler handles the LLM; some people call it a wrapper; an agentic handler is the same thing as a handler.  ← L170
→ B2.5 B3.4 B8.3

R3.8 A worker gets only one turn: as soon as it is done, it dies; while it is alive it can be idle, but it can never take another hydration.  ← L73
→ B1.8 B8.14

R3.9 A blink is one full turn, and a full blink and a blink are the same thing: the worker opens the turn, hydrates, does its work, finishes its turn and dies. Workers have to work their blinks and do everything the way it is supposed to be done.  ← L173 L163
→ B3.5 B6.11

R3.10 A worker hydrates when it starts its turn: that is how it gets on scope.  ← L171
→ B3.6

R3.11 Each worker does its job and dies: there is no handoff between the workers.  ← L70
→ B4.17

R3.12 The workers that can write provenance write provenance, and they write context if there needs to be.  ← L70
→ B4.10

R3.13 A worker can talk out; it is generally not wanted that the workers talk back and forth with each other directly.  ← L74
→ B5.7

R3.14 Two orchs are always alive, because somebody always has to be alive to keep the build going: with one orch, if the orch and the observer died at the same time, nobody would be alive to start anybody.  ← L50
→ B2.8 B7.10 B9.4

R3.15 The orch orchestrates the runs: it makes sure every new headless has the handler it is supposed to have, and whatever little hydration it needs to understand what it is supposed to do; the handler should handle most of that.  ← L53
→ B2.8 B5.5 B6.10 B6.33 B7.5 B8.9

R3.16 The orch tells the workers what they are supposed to be doing: it designs the run.  ← L54
→ B6.10 B8.10

R3.17 The orch decides how much is a block, and what the builder has to be hydrated on so that it can complete a build to an expected output that can pass.  ← L84
→ B5.13 B6.9

R3.18 A turn for an orch is hydrating the workers and seeing them through until that turn is done: the builder did his job, the audit did his job and the judge did his job.  ← L167
→ B3.7 B6.24

R3.19 The orch moves the pin back when it sees that the verdict was a fail, or was progress but not a full pass.  ← L108
→ B4.8 B5.17 B6.21

R3.20 The orch spins up whoever died, when the observer notifies it of a death that was not planned; this is not seen very often.  ← L123
→ B9.3

R3.21 In theory the orch and the observer are stationary.  ← L57
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "stationary they don't run like a runner.. I would think that that the observer might run more.. stationary means that the orch doesn't move around alot. it goes to the handlers files, and the spec stack and to the spun up headless workers.. where as the builder, audit, judge all have things that require reading, maybe writing, going to git, calling git, testing and things... the orch has a very busy job, but it's paths are simler than the other agents... is all I was saying."
→ B8.18

R3.22 The builder builds the spec: the engineering spec is the builder's file.  ← L41 L88
→ B2.9 B7.6 B8.6

R3.23 The builder is hydrated on the block it is on by a line number: it goes to Arch and hydrates on the spec line number that is the block for this turn.  ← L60
→ B4.5 B5.10 B6.11

R3.24 The builder may go through the pins to look things up, and only through the pins: it never reads the entire documents and never the entire spec document; it reads what it is handed.  ← L89
→ B5.10 B6.11 B8.6

R3.25 The builder may use whatever it has to out in the world, tools and so on, to build the thing; it may not go rummaging around in all the files or in the git.  ← L90
→ B8.7

R3.26 The builder hydrates, builds its block and commits it to git; then it dies.  ← L62
→ B5.15 B6.11

R3.27 A turn for a builder is a hydration and an output.  ← L165
→ B3.7

R3.28 The builders can normally write a gap and contra-diff log in the build stack, and it is committed to git.  ← L94
→ B2.18 B4.14 B8.13

R3.29 A build log is fine: it is held in the build stack and committed to git.  ← L95
→ B4.14

R3.30 The builders commit, push and roll back on the user's GitHub, git or GitLab.  ← L135
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.." BOT WORDS: the prose still has it otherwise: L62 the builder dies after the commit, L63 the push comes after the audit passes, L108 the orch moves the pin back, L135 the builders push and roll back. L63, L108 and L135 are his to edit.
→ B5.16 B5.17 B8.11

R3.31 The audit audits the commit as soon as it is committed, before it is pushed.  ← L63
→ B2.10 B6.12 B6.13 B7.7 B10.2

R3.32 The audit keeps everything in line from the run's side: it makes sure the judge did its thing, and it makes sure the proposed code will be accepted by the git.  ← L65
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "that is a good point, the observer is still watching the judge, so audit dies after the judege is done with verdict and providense,, this will save tokens on the observer so it doesn't have to the audits job." BOT WORDS: the prose still has the audit die at the push (L63), before the judge works. L63 is his to edit.
→ B2.10 B6.19 B10.5

R3.33 When the audit finds something, it writes provenance.  ← L99
→ B5.12 B6.15

R3.34 The audit can nudge the judge, but not very often: when the observer has nudged the audit about something that is the judge's job, the audit nudges the judge before the audit dies.  ← L99 L100
→ B5.20

R3.35 The audit's job ends at the git, and at writing provenance if it needs to.  ← L103
→ B6.19 B8.12

R3.36 The judge judges the block against the expected output, and the judge judges it live.  ← L66
→ B2.11 B6.17 B10.3 B10.4

R3.37 The judge has an expected output, or more than one if it is judging a block of more than one line.  ← L67
→ B4.6 B5.11 B7.7

R3.38 The judge writes the verdict.  ← L68
→ B2.11 B4.7 B5.11 B6.17 B8.12

R3.39 The judge's verdict can be: regression, which is bad; progression, which is still not complete but better than what we have; correct; superseded, which is correct but has things added that were not scoped, so it is still wrong; or plain wrong, completely out of scope.  ← L106
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "the five words + writing the verdict and providense... the arch will adobt the Keel hanlders once they are built so everything will be the same." BOT WORDS: L108 speaks of a fail, progress and a full pass. The Arch handler, which is not the prose, names pass, progress and fail as the verdicts in Arch today, and the provenance of the audit on this line says the README of the Arch server lists a fourth, refused.
→ B4.7 B4.8

R3.40 Where the current state and the proposed one differ, the judge decides which one wins: which is progression and which is regression.  ← L105
→ B6.18

R3.41 The judge does not need to talk back to the audit: it takes the nudge in and does what it is supposed to do, or writes in the provenance that it was done or did not need to be done.  ← L101
→ B5.20

R3.42 The judge's job ends at the verdict, and at provenance if it needs to.  ← L103
→ B5.11 B6.17 B8.12

R3.43 The judge tests live, normally in a sandbox in the build stack, so that the judge does not have to be wild on the machine; that sandbox would probably live in the web app.  ← L137
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "I said we normally have a sandbox on my machince that the judge or the llm builds things in,,,, so in this situation I am not sure ... I would guess the judge needs to use his sandbox that he has,, but a headless doesn't have one of it's own.. so yeah.. I dunno... I don't even know if it's needed at all. I just know that is one of the things in the past we have used"
→ B2.13

R3.44 The observer is the watcher, more like a watchdog: it watches over the entirety of the build.  ← L110 L111
→ B2.12 B6.28

R3.45 The observer watches the processes and says something when it sees something wrong that something else did not catch: a workaround, a skipped spec line, a passed turn that was wrong, anything that is cheated, not wired or not observed live. It tells the judge and the audit that they have a problem to check out.  ← L111
→ B5.19 B6.28 B8.4 B9.8 B10.6

R3.46 The observer catches a judge that passed something that should not have been passed, and an audit that did not catch something, so that the git failed and it was still pushed and nobody said anything.  ← L112
→ B9.8

R3.47 The observer observes and then takes action if something is wrong: it is not written as just an observer whose whole job is to look.  ← L113
→ B8.5

R3.48 The observer has to be quick: it has to say it before they die, because the workers, the judges and the orchs all die.  ← L114
→ B6.28

R3.49 The observer is the only one that stays alive for more than one turn, so it holds the largest scope of the build: it is the only one that sees more than one slice of the project.  ← L115
→ B2.12

R3.50 A turn for an observer is a section or 100,000 tokens: an observer is run to about 100,000 tokens; the builds of the owner are generally in sections, and if a section is small and the observer does not burn 100,000 tokens, it is there for the whole section.  ← L116 L117 L166
Context · OWNER WORDS, chat 12-20 08:35, not yet in the prose: asked what the observer does when its section ends before 100,000 tokens, he answered "this is in prose already L119". BOT WORDS: read as: at the end of its section the observer hands off as L119 has it.
→ B3.7 B6.29 B6.30

R3.51 Once an observer is spun up, it never dies before the builder, the audit, the orch and the judge of that turn, even when that requires it to stay alive a little longer than 100,000 tokens.  ← L120
→ B6.31

R3.52 The observer catches it if somebody does not nudge somebody, and nudges him: it is your turn.  ← L72
→ B5.19 B9.6

R3.53 The observer is the one that normally talks to the others.  ← L102
→ B5.19

R3.54 The observer sees a death that was not planned and notifies the orch.  ← L123
→ B5.19 B9.3 B9.4

R3.55 The observer tells the orch when a worker stays alive too long, does not die after its turn or does not do what it is supposed to do, and spins out and eats tokens: that worker is off the ranch and has to be killed.  ← L124
Context · BOT WORDS, open for the blueprint: the prose says the worker has to be killed and does not say who kills it.
→ B2.4 B8.15 B9.7

R3.56 The observer may catch a builder going to a drive it is not supposed to go to, or trying to source data in a database.  ← L126
→ B8.8

R3.57 The observer makes sure the workers are doing what they are supposed to be doing.  ← L127
→ B8.4

R3.58 If all the orchs are dead, the observer keeps the build going: it spins up an orch and hydrates it enough to know what block it is on, and that orch handles the next block.  ← L56
→ B4.16 B7.10 B8.9 B9.5

R3.59 The pre-written observer handler is correct, because of this spec stack; if somebody changes it, that is their problem.  ← L128
→ B7.11

R3.60 Generally atomic pins are used in the git: a build is pushed live, and rolled back if it fails.  ← L77
→ B2.14 B9.1

R3.61 The atomic pin is what is used in the ExNulla site; the git of the ExNulla site is where to look to explain it.  ← L157 L157
Context · OWNER WORDS, L157: "I want to say it is a SHA-256 pin." and "We may have used it in the Thesis web or Thesis coin site too."
→ B2.14

R3.62 Many different handlers can be built; the base handlers are the ones the owner typically uses.  ← L16 L14
→ B2.6

R3.63 The user can adjust the process in the build stack so that it is customized to them or to that build: a 15 agent build, a 50 agent build or a 100 agent build.  ← L15
→ B5.25 B6.33

R3.64 There can be a different Keel, or a different Keel setup, for a different build type, with different handlers and different workers: a website, software, tooling or a movie editor.  ← L32
→ B2.20

R3.65 A user who is not using the Arch stack uploads their own architecture documents to an Arch reader.  ← L28
→ B2.22 B5.24

R3.66 An architect live in the build stack can work in the Arch stack as the build goes.  ← L97
→ B2.23 B5.14

R4.1 Keel only runs when it is started.  ← L45
→ B6.1 B9.10 B10.1

R4.2 The user says go: the user spins up the first orch. That is part of the command center; since the build stack stands alone, there is a button on the build stack that the user pushes to spin up the first orch.  ← L43 L44
→ B1.8 B2.4 B5.1 B6.2 B8.9 B10.1

R4.3 The spec stack that starts the build is the live spec stack, up in its environment, not loose documents.  ← L42
→ B6.3

R4.4 When the user starts the build, the user hands the sign-ins to the orch, and the orch puts them in its handler.  ← L47
→ B4.15 B5.3 B6.2 B6.5

R4.5 A user could start Keel and have it wait for the Arch stack to be ratified, and then it takes off.  ← L46
Context · OWNER WORDS, L46: "That is not how I do it: I oversee my architecture by hand, because the better the architecture is, the better the build goes." OWNER WORDS, chat 12-20 08:35, not yet in the prose: asked whether this is in the first version: "the system is customizeable."
→ B6.4

R4.6 The first thing the first orch does when a build starts is start the second orch, which hydrates on its handler and then sits idle.  ← L51
→ B6.6

R4.7 The first orch starts the build and does its job; when it dies, the second orch is promoted, and the first thing it does is spin up another orch, which sits and waits.  ← L52
→ B6.8 B6.24 B9.4

R4.8 Promoted means: an orch that sat idle, waiting for its turn, a twin of the one already doing the exact job, is promoted by that one right before it dies.  ← L174
→ B3.10 B6.23

R4.9 In a turn the orch hydrates the builder, and the builder goes off and does the builder's thing; then the orch hydrates the judge and the audit.  ← L59
→ B1.17 B6.8 B6.12

R4.10 If the audit passes the commit, it is pushed to git, and the audit dies.  ← L63
→ B5.16 B6.14 B6.19 B7.7

R4.11 It is pushed to git so that the judge can run it live.  ← L66
→ B6.16 B7.7 B10.3

R4.12 If the build does what it is supposed to do and passes the expected output, the judge writes the verdict, the Arch stack is indexed, and the build goes to the next block.  ← L68
Context · OWNER WORDS, chat 12-20 02:13, not yet in the prose: "somehow the spec file needs a line or lines to be marked complete by the llm so that they know that part is done and the next line, lines, block or section is up ... so this might take an amendment to the stack... tell me what you think it should be, and I will get it done by seat one,,, atomic is hard for the llm to back track and fake, compared to a tick box that they can go back and adjust, we have used atomic push pins with sha256 and checkpoint index before" BOT WORDS: "the Arch stack is indexed" is read as that mark.
→ B4.11 B5.13 B6.20 B7.8 B10.4

R4.13 On a yes, the pin is pushed in the Arch and in the git, if that has not been done already, and the orch hands off to the other orch.  ← L69
Context · BOT WORDS, open: the prose does not say what act on Arch "the pin is pushed in the Arch" is. See the words of the owner in the note on R4.12: it may take an amendment to Arch.
→ B4.11 B4.13 B4.17 B6.20 B6.23

R4.14 The loop: the live orch spins up the next builder before it dies; the new orch is then the one that spins up the judge and the audit, and the next orch, and so on.  ← L55
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: "sees the whole turn through and starts the next builder because the orch knows the next block that needs to be served whether it was indexed or a rehydration with providense and verdict... then it hands off and dies, give me the line in prose I need to edit." BOT WORDS: the prose gave two pictures of the loop, L55 against L59 with L167 and L69. His words settle it as: the orch sees the builder, the audit and the judge through, spins up the next builder, hands off and dies. L59, L69, L167 and L147 are his to edit.
→ B6.22 B6.23 B6.24

R4.15 With atomic pins, which the builds of the owner use, a pushed build that failed live testing has its pin moved back, and the block is run again.  ← L107
→ B5.17 B6.21 B9.1

R4.16 When a builder did not build the block correctly, that builder dies, and a new builder is spun up and handed the same block again, with the provenance and the verdicts, so that it knows what went wrong and what not to do.  ← L92
→ B5.13 B6.15 B6.22 B7.9 B9.2

R4.17 Each further failure adds provenance and verdicts to help the next builder build it correctly; four or five passes are not unheard of, when a builder tries to cheat or work around something, or is blocked by a guard rail: it has to be hydrated differently or try something different.  ← L93
→ B6.25

R4.18 If the builder does not have enough hydration to build the block, the spec is adjusted so that it does; sometimes the adjusting is just the judge's verdict saying it was built wrong and why in the provenance, or the audit's provenance saying what was done wrong and why.  ← L91
→ B4.9 B6.15 B6.26 B7.6

R4.19 Nothing is on timers: there can be flags and nudges, where each one nudges the next, and all of it happens as fast as LLMs go.  ← L71
→ B5.7 B6.27

R4.20 When the observer hits 100,000 tokens, it hands off to the idle orch while that orch is idle; then the observer dies, and the orch spins up a new observer and hydrates it with the handoff and the observer's handler.  ← L119
→ B4.17 B6.7 B6.30

R4.21 The orch does not hydrate an observer on every turn: it hydrates an observer only when the observer handed off to it.  ← L118
Context · OWNER WORDS, chat 12-20 02:00, not yet in the prose: asked who spins up the first observer of a build, he answered "The first orch". BOT WORDS: L118 is his to edit.
→ B6.7 B6.32

R4.22 When a worker goes rogue, whatever is in that turn may be lost, because nothing in that turn can be trusted.  ← L125
→ B9.7

R4.23 If the model's usage limit is hit in the middle of a turn, the build freezes; when one model is used for everything, everybody dies; Arch and git do not lose it, so the build is not lost, and it waits for the limit to come back.  ← L143
→ B7.3 B9.9 B9.10

R4.24 A build can be stopped, but it is hard to stop in the middle of a turn: a builder stopped in the middle of a turn leaves work that is most of the time no good, and the user eats that, or waits until the builder or the judge is done.  ← L146
→ B6.35 B6.36 B9.12

R4.25 The best time to stop a build is right after the orch has spun up the other orch, when nobody is alive except the two orchs and the observer and they are all idle.  ← L147
→ B6.35

R4.26 In an emergency the build is stopped in the middle, and whatever was in the middle is lost.  ← L148
→ B6.36 B9.12

R4.27 The owner would keep the outcome of a turn in git: it is committed and pushed, it sits there in git, and it is brought back from git for the judge; otherwise there are stray orphan files everywhere, and the build loses its tree and its process.  ← L141
Context · OWNER WORDS, L141: "Maybe there is a better way."
→ B4.12 B5.17 B6.16 B9.15

R5.1 The person acts only at the start, or when the observer or the orch goes to the person and says there is a problem: we cannot pass this segment.  ← L130
→ B5.21 B8.16 B9.13

R5.2 How free a headless is to run commands is per the user.  ← L132
Context · OWNER WORDS, L132: "Mine run with dangerously bypass permissions on, or Codex YOLO, because I handle most of my governance through the stack."
→ B5.6 B8.17

R5.3 The tighter a user runs the headless workers, the more the user has to be involved: the user has to have an IDE watching, to answer their questions.  ← L133
→ B8.17

R5.4 What each role may touch on the machine, what must be kept apart and what may leave the machine are all in the Arch stack: the Arch stack governs, and if it is not in there, it should be.  ← L134
→ B8.1

R5.5 Each role signs in to Arch: the builder, the judge, the audit and whoever else; agents that are added are signed in to Arch.  ← L48
→ B2.16 B5.8 B8.2 B8.19

R5.6 Passwords are normally not put in durable memory.  ← L47
→ B4.15

R5.7 A user sets up the creds: an SSH alias, or the APIs of GitHub and GitLab; git is on the local machine.  ← L136
→ B5.18 B7.4

R5.8 The audit, the architect and the judge can write provenance and context into the Arch stack.  ← L96
→ B4.9 B4.10 B5.12 B5.14 B8.13

R5.9 A worker cannot build off spec, and it cannot go rogue.  ← L162
→ B4.19 B8.6 B8.15

R5.10 A worker cannot do somebody else's job, and a worker cannot live forever.  ← L163
→ B8.3 B8.14

R5.11 In the Arch stack, prose is law, the outline is law under the prose, the blueprint is law under the outline, and the engineering spec is the builders' build sheet: it is what they build off.  ← L176
→ B3.14 B4.2

R5.12 Whether a builder commits and pushes on every block, or may only commit while somebody else pushes, is part of the Arch stack and how the spec is written.  ← L79
→ B8.11

R6.1 The build stack does not really hold persistent state: the persistent state is held in the architecture documents.  ← L30
→ B1.10 B4.1

R6.2 The provenance and the persistent memory for the models are between the Arch stack and the git.  ← L31
→ B1.10 B4.1 B4.16 B9.10

R6.3 Provenance is history and memory: it is what is used to hydrate the LLMs, so that they know they have done this before and that what they did was wrong, or sometimes right.  ← L180
→ B3.12 B4.9 B7.9

R6.4 State is where the build stands right now: not where it was five minutes ago, and not where it will be in ten minutes.  ← L179
→ B3.12 B4.16

R6.5 The outcome is the product the work is supposed to build, derived from the prose, the outline, the blueprint and the engineering spec.  ← L178
→ B3.12 B4.19

R6.6 The hydration blocks are in the spec already, in the spec stack.  ← L61 L172
→ B4.3 B5.10 B7.6

R6.7 Every section and every line is pinned together, so that a worker can go from one document to another without having to read all of the documents.  ← L177
→ B4.4 B7.6

R6.8 A block is whatever has to be built so that the judge has something to judge.  ← L81
→ B3.8

R6.9 A block is normally one line, kept line by line where it can be; sometimes six or ten lines have to be built together, and sometimes a whole section.  ← L82 L83
→ B4.5 B6.9

R6.10 A section is normally a full section of the spec, like S1, S2 or S3, often a component, a middleware, a front end or a piece of the back end; a section can be whatever the spec says.  ← L85
→ B3.9

R6.11 A handoff is what one LLM hands off to another LLM.  ← L175
→ B3.11 B4.17

R6.12 What a turn leaves behind and what a finished build leaves behind are whatever the blueprint and the spec say: the names of the files, what touches what and what is wired to what.  ← L139
→ B3.16 B4.18

R6.13 Where the built code lands is named in the blueprint and the spec; in the owner's builds it lands in his git repo.  ← L140
→ B3.16

R6.14 Keel has a git.  ← L156
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "ts strict or rust for keel, and then what ever is needed for the web app part to fit in the web site. repo Keel in git"
→ B3.15 B3.17 B3.18 B10.7

R7.1 Before the push, the audit looks for whether the commit is set up to pass the git: Prettier, lint, whatever it needs to pass the git.  ← L64
→ B6.13 B10.2

R7.2 The order of the judge and the audit may go either way, as long as the judge really judges it live; when the judge goes before the audit, the judge forgets to test it live.  ← L76 L78
→ B6.13 B10.3

R7.3 Keel itself goes live with atomic pins, and it is pinned back atomically if it is bad.  ← L156
→ B9.14 B10.7

R7.4 There is no trial stack: a build is run, and the friction is dealt with and fixed.  ← L154
→ B10.8

R7.5 Keel is not tried with a fake headless: faking live is a workaround, and Keel is built live.  ← L155
→ B10.9

R7.6 From the Bridge the person can see that somebody is over budget, or that something is wrong in the build.  ← L131
→ B5.22 B7.13

R8.1 Keel is built first; then the Bridge or Pulse is built.  ← L151
→ B10.12

R8.2 Keel is not built just to run Pulse or the Bridge.  ← L152
→ B7.12

R8.3 The earlier line about the hand-done audit handlers of the owner being done with Pulse is wrong: he was talking about something else.  ← L153
Context · BOT WORDS: the earlier line that L153 corrects is not in the prose L1 to L180.
→ B10.13

R8.4 The first version is built, and the work goes on from there.  ← L160
→ B10.11

R8.5 Keel does not use the Nexus orch, which was a lexicon, database-driven, deterministic runtime engine, with verbs: it should work, but the LLMs could not build it very well; it is complicated and would make this build a lot harder than it needs to be; it can always be added later.  ← L158
→ B1.16

R8.6 The command center, called the Bridge, is built next: it is the screen the user watches, with the token counts, what is going on in the build stack and what is going on in the Arch stack.  ← L23 L24
→ B3.13 B5.22 B7.13

R8.7 From the Bridge the user can click a button to go to the build stack, which should not really be needed if everything is going well, and a button to go to the Arch stack, which the user will probably do more often.  ← L25
→ B5.23

R8.8 Starting a build is part of the command center, and there can be a stop button on the Bridge; because the build stack stands alone, it has its own button to start a build, and there can be a button on the build stack itself to stop one, for when it is used without the Bridge or Arch hooked up.  ← L44 L149
→ B1.14 B5.2 B5.23

R8.9 There is not much to look at on the build stack: the owner generally operates from the token page, can look at the Arch page just as easily, and does not look at the build stack much.  ← L26
→ B2.3

R8.10 The build stack can stand alone: somebody can use it with their own architecture documents.  ← L27
→ B1.13

R8.11 Generally the builders, the judges and everybody else go straight to the Arch stack as it sits and build off it as it is designed to be built off.  ← L29
→ B1.13 B5.9

R8.12 If Arch cannot be reached, nothing can be built in this system, unless there is a copy of the Arch stack's files and an Arch reader to load them into.  ← L144
→ B7.1 B9.11

R8.13 If the build stack and Arch are both web apps on the same server, then when Arch is down the build stack is probably down too.  ← L145
→ B7.2

R8.14 Easy turns are fast and hard turns are slow: a big block of ten or fifteen lines built together is a lot slower than one easy line.  ← L86
→ B6.34

R8.15 Builders normally burn the most tokens, followed closely by the judge and the observer; observers burn a lot in a 10 or 15 agent build.  ← L122
→ B7.15

R8.16 A very simple build might have only one observer; a very complicated build might have 500 observers through its course.  ← L121
→ B7.16

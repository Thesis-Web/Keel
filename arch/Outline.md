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

R1.17 Keel is a stand-alone web application, a separate application from Arch: it can stand alone, and it is also built to plug into Arch directly.  ← L184 L188
→ B1.20 B1.22

R1.18 Arch is a stand-alone web application. Helm is not built yet: it is a user interface control panel where a user can watch the process unfold across all the systems that are running.  ← L187 L189
→ B1.20 B3.13

R1.19 Arch, Keel and Helm can each run completely on their own, or plugged into one or more of the other apps in the system; plugging them in or not is a user setting.  ← L190
→ B1.20 B7.19

R1.20 Arch and Keel are designed to be plugged into each other and run as an agentic build system, and to plug into Helm.  ← L191
→ B1.21

R1.21 A user can design their Arch stack and then build it with their own system, or by hand if they want; a user can build their own spec stack and use Keel to run the agentic build; a user can run Helm to watch their IDEs or headless workers that are not part of Arch or Keel at all.  ← L192 L193 L194
→ B1.21

R1.22 Keel and Arch can be plugged together and used without Helm; Helm can be plugged into Arch, into Keel or into both, and watch or oversee the whole process from the Helm.  ← L195 L196
→ B1.21

R1.23 Keel is stand-alone, and the only way a user gets it is paying for it.  ← L306
→ B1.25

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

R2.19 The Arch reader, also called the Arch spec reader: it is built already, and a copy of it inside Keel is turned on when Keel is stand-alone, so that the build stack can stand alone.  ← L28 L205
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "the arch reader is build and I think it's in downloads or in the exnulla page or servers somewhere. so you should be able to put a copy in there, and also it should have a git repo so it doesn't get lost... just call it arch-reader app" OWNER WORDS, chat 12-20 morning, asked which built thing it is: "i think it's 1 .. it's built and never used, I think 2 was one or the first ones. it's just something a user can use to read their stack but not edit it off line, so they can have their stack on their local machine." BOT WORDS: 1 was arch-read.mjs, the command-line reader of a stack; 2 was the reader HTML the editor exports.
→ B1.13 B2.22 B3.18 B3.19

R2.20 An architect, who may be live in the build stack.  ← L97
Context · OWNER WORDS, chat 12-20 08:35, not yet in the prose: "the system is customizeable. I see though that we can put the arch handler in the builder stack also.. this way someone that wants to run full agentic through the build stack can start their arch from the bridge or command system (similar to a dash board...) <-- another build not this one."
→ B2.23

R2.21 The login of Keel, with its permissions, which Keel will need for the app: it is very similar to the login that is in Arch already.  ← L185 L220
→ B1.24 B2.25

R2.22 The levels: each sign-in has one, and Keel starts with owner, arch, orch, builder, audit, judge and observer.  ← L222 L223
→ B2.26 B3.21

R2.23 The permissions set for the handlers of Keel, which governs what they each are allowed to do, and the settings in Keel where the user can change it.  ← L185 L185
→ B2.27

R2.24 The turn check list: a sheet with ticks on it, which it might be easier to have.  ← L182
→ B2.29

R2.25 The manifold, which plugging the apps together might take, like the one done in Nexus: Keel will need its part of it to plug in.  ← L199 L200
→ B1.23 B2.30

R2.26 A copy of the Arch handlers, which Keel has beside its own handlers: the Arch handlers can be copied onto Keel.  ← L188 L184
→ B2.31 B3.18

R2.27 The git setup of Keel: Arch needs its git setup and Keel needs its git setup.  ← L197
→ B1.22 B2.32

R2.28 The creds of a build: the user names and passwords of its agents, which, best case, the orch writes into the handler for each agent.  ← L228 L255
→ B2.33

R2.29 The permission settings of each headless, which Keel writes at spin up.  ← L218
→ B2.34 B5.44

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

R3.6 The owner thinks the model builds whatever it builds on the user's machine; an MCP adapter, or something like it, might be needed to let it link to a browser.  ← L39 L39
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

R3.30 The builder commits on the user's GitHub, git or GitLab; it does not push and it does not move the pin.  ← L135 L259
Context · BOT WORDS: L135 has "The builders commit, push and roll back". L181, L259, L270 and L280, added by the owner on 12-20, are his later word, and this line is written under them. By them the builder commits, the audit pushes, the judge pushes the pin and rolls back, and the orch can move the pin back (L254). L135 is his to edit. OWNER WORDS, chat 12-20 02:00, said before L181 was in the prose: "I think audit pushes, and the judge rolls back, but orch can, but the judge has more of a connection to git already orch doesn't really mess with git.."
→ B5.16 B5.17 B8.11 B8.26

R3.31 The audit audits the commit as soon as it is committed, before it is pushed.  ← L63
→ B2.10 B6.12 B6.13 B7.7 B10.2

R3.32 The audit keeps everything in line from the run's side: it makes sure the judge did its thing, and it makes sure the proposed code will be accepted by the git.  ← L65 L181
Context · BOT WORDS: L63 has the audit die at the push, before the judge works. L181, added by the owner on 12-20, are his later word, and this line is written under them. By it the audit finishes by making sure the judge finishes its job, and closes after the judge closes. L63 is his to edit. OWNER WORDS, chat 12-20 02:00, said before L181 was in the prose: "that is a good point, the observer is still watching the judge, so audit dies after the judege is done with verdict and providense,, this will save tokens on the observer so it doesn't have to the audits job."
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
Context · BOT WORDS: L124 says the worker has to be killed and does not say who kills it. L246, added by the owner on 12-20, has it: the orch can spin down agents that hung or did not die.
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

R3.61 The atomic pin is what is used in the ExNulla site, and the owner wants to say it is a SHA-256 pin; the git of the ExNulla site is where to look to explain it.  ← L157
Context · OWNER WORDS, L157: "We may have used it in the Thesis web or Thesis coin site too."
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

R3.67 As the turn goes on, each handler ticks its finished task on the turn check list.  ← L182
→ B2.29 B5.29

R3.68 Nothing is written on the sheets by the handlers: a sheet is just a check list that they did the things they should do.  ← L182
→ B2.29 B4.22

R3.69 The owner thinks the manifold lives in the server of each app, which is not part of the Keel build spec: the web agent will build the server out, but Keel will need its part of the manifold to plug in.  ← L200
Context · BOT WORDS, open: the prose does not say whether "which is not part of the keel build spec" is said of the manifold in the server of each app, or of the server itself. The words are carried as he wrote them.
→ B1.23

R3.70 The manifold is not in a separate application: if it were a separate application, none of the apps could run alone.  ← L200
→ B1.23

R3.71 The manifold is the one list of the seams where the apps plug into each other; for each seam it says whether the app uses its own, or uses the one in the app it is plugged into.  ← L201
→ B2.30 B4.23 B7.19

R3.72 The manifold authorizes nothing: the app that owns a thing governs it.  ← L202
→ B4.23

R3.73 The seams are the sign-in, the stack, the git, the handlers, the build and the watch.  ← L203
→ B2.30 B3.22 B4.23

R3.74 The sign-in seam: each app alone has its own sign-in; plugged together, one sign-in works across them, with one tree of the user and the user's children.  ← L204
→ B1.22 B5.27

R3.75 The stack seam: Keel alone builds from a spec stack the user brings, loaded into the Arch spec reader that is available inside Keel, so that the processes of Keel can work against the user's documents directly, without the processes having to conform to a completely different structure.  ← L205
→ B1.13 B2.22 B2.36

R3.76 Arch takes the place of the Arch spec reader when Keel is plugged in, kind of like the RBAC system in Nexus, use ours or not: here it is use the Arch editor, or load your docs into the Arch reader.  ← L205
→ B2.36

R3.77 The git tree section that is now part of the Arch release 30 and later will have to be added.  ← L205
Context · BOT WORDS, the reading of the seat: said in the middle of his words on the copy of the Arch spec reader inside Keel, so it is read as added to that copy. The prose does not name what it is added to.
→ B2.36

R3.78 Keel alone: the verdicts and the provenance go to a log file, or where the user specifies. Plugged into Arch: the stack is the Arch stack, and the verdicts and the provenance are written in Arch.  ← L205
→ B4.24 B5.39

R3.79 The git seam: each app alone has its own git connection; plugged together it is one connection, and the user connects once.  ← L206
→ B2.32 B5.43

R3.80 What "plugged in" is for the git is not decided: a plug in, SSH, a webhook, an API, MCP, an HTML data system like the one in Nexus, or the manifold. The owner wants the best way to do it, one that works correctly every time on any machine that might be encountered, Mac, Windows, Debian, Arch Linux, and needs advisement on it.  ← L206
Context · BOT WORDS: L315 to L324, added by the owner later on 12-20, are his later word on the git: the lines R3.94 to R3.102 are written under them. L206 is his to edit.
→ B5.43

R3.81 The handlers seam: each app keeps its own handlers, plugged in or not.  ← L207
→ B1.22

R3.82 The build seam: the workers, the nudges, the flags and the turn check lists belong to Keel.  ← L208
→ B4.26

R3.83 The watch seam: Helm reads what is happening now from each app it is plugged into.  ← L209
→ B5.42

R3.84 The seams are built the same way in all three apps, so that Helm needs nothing new from Arch or Keel when it is plugged in.  ← L210
→ B5.42

R3.85 When Arch and Keel are plugged together, the git setup has to work as one; when they are separated, each has to work for the application it was designed for.  ← L197
→ B1.22 B2.32

R3.86 Arch, Keel and Helm are web apps, so maybe they do not have to be unplugged from each other: they are just turned off, or functions of them are turned off. That might be easier as a whole.  ← L304
→ B1.25

R3.87 The owner likes the idea of just turning something off and on, versus trying to plug in.  ← L305
→ B1.25

R3.88 A user with Keel alone still needs expected outputs, verdicts, provenance and pinning. That is tricky, because the Arch reader is not an editor.  ← L307
→ B2.37

R3.89 Maybe that user gets a very light version of Arch that allows adding expected outputs, verdicts and provenance, and pinning, but not all the other stuff: Arch with a lot of the functions of Arch just not there.  ← L308
Context · BOT WORDS: L205 has Keel alone build from a stack loaded into the copy of the Arch reader, with the verdicts and the provenance in a log file. L307 to L310, added by the owner later on 12-20, are his maybes over that. Both are carried; neither is decided.
→ B2.37

R3.90 For the spec stack a user brings to Keel alone, the owner thinks the markdown download does it.  ← L309
→ B2.37

R3.91 The owner does not know on the expected output for a build alone: maybe it runs without one.  ← L310
→ B2.37

R3.92 The owner still thinks a manifold, because Helm is coming: the manifold will help when new things are built that plug in to the system, like a persistent memory, state, and so on.  ← L311 L312
→ B1.26

R3.93 The owner thinks a Cortex-like system (maybe Net), a persistent memory system, can be plugged in.  ← L313
→ B1.26

R3.94 A copy of a user's git or GitHub is never kept on the server: some people have git trees that are hundreds of terabytes.  ← L315
→ B4.27

R3.95 The owner sees just the tree being stored, not the files: just pointers to those files. The files themselves are not needed; they live on GitHub, GitLab, or the git on the local machine.  ← L316
→ B4.27

R3.96 Click the file and the file opens on the local machine, or a GitHub window pops up.  ← L317
→ B5.48

R3.97 The beta users do not get an SSH to the owner's hub or to his droplet directly, and they need access to their git on their machine, or their GitHub.  ← L318
→ B5.47

R3.98 The owner sees the git on the personal machine as a user name and password with permission: the git calls the Arch, or the Keel when it is built, or the Helm if Helm needs git (it probably does), by way of the user name and password system there is already. That way the droplet is protected by the permission and the user name and password system.  ← L319 L320
→ B5.43 B5.47

R3.99 The owner believes the API has to be called from the local machine; once the connection is established, the app should be able to carry a pointer to the file.  ← L321
→ B5.47

R3.100 For GitHub the owner thinks the SSH works, but everyone else just has the user sign in to GitHub with their creds and verify that the app has permission to their GitHub.  ← L322
→ B5.48

R3.101 Sending the tree after each commit is the owner's choice for now.  ← L323
→ B5.49

R3.102 The always connected application for the local git needs to be built too, with a download button for it on the git card.  ← L324
→ B5.49

R3.103 Arch can pin the stack to GitHub.  ← L340
→ B4.28

R3.104 If a file tree is made in the architecture phase, the files can be pinned to the spec, the outline and the blueprint if wanted.  ← L341
→ B4.28

R3.105 Think of a touch file tree: just blank files. The tree can be built and pinned to in the architecture phase.  ← L342
→ B4.28

R3.106 When a new feature or an update is added to a repo, the specs can be pinned to the current build state.  ← L343
→ B4.28

R3.107 The planned file tree is saved with the stack.  ← L344
→ B4.28

R3.108 The owner said stand alone before; but for the web app it just makes sense to him that the new apps are plugged in and things are then just disabled.  ← L384
→ B1.27

R3.109 They are all left plugged in and things are just turned off, like most of Arch and Helm, such that a user can turn pieces of Arch and Helm on and off.  ← L385
→ B1.27

R3.110 For the beta it is all just selectable. Later it will be behind a pay wall.  ← L386
→ B1.27

R3.111 The app that Arch already has can be used.  ← L388
→ B5.50

R3.112 A user could choose not to use git. But if they do, the git system that is already working does not have to be remade.  ← L389
→ B5.50

R3.113 The tree in Keel should be automatic, just like Arch.  ← L390
→ B5.51

R3.114 Git via the constant connection (the phone-like application), or hosted git through the SSH, automatically updates the tree.  ← L391
→ B5.51

R3.115 The owner would think the tree in Keel would look just like the one in Arch.  ← L392
→ B5.51

R3.116 The download button is in Arch right now. That is the job of the web app, page, site and server agent.  ← L393
→ B5.51

R3.117 Lines that are judged by the same live act, or need the same yes from the person, are one block. This is part of the job of the orch.  ← L408
Context · OWNER WORDS, L408: "lines that are judged by the same live act, or need the same yes from you, are one block. this is part of orchs job." BOT WORDS: "you" is read as the person whose yes the build needs.
→ B6.44

R3.118 The orch is expected to make common sense decisions to keep the build moving.  ← L409
→ B6.45

R3.119 It is the job of the orch and of the audit to see if the pins answer the questions before the build is stopped and the owner or the architect is asked.  ← L410
Context · OWNER WORDS, L410: "orch and audits job is to see if the pins answer the questions before the build is stopped and the owner or arch is asked.." BOT WORDS: "arch" is read as the architect (L97).
→ B6.46

R3.120 For the rest of this build the architect is owner: able to answer for the owner in his absence.  ← L411
Context · OWNER WORDS, L411: "for the rest of this build arc is owner.. able to answer for the owner in his absence." BOT WORDS: "arc" is read as the architect (L97, and L410 has "arch"). Read as: a question of the build that would go to the owner goes to the architect while the owner is away; it gives the architect no sign-in of the owner. It is a rule of this build only ("for the rest of this build") and asks no function of the product; it is carried down as a rule of the build.
→ B6.48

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

R4.10 If the audit passes the commit, the audit pushes it to git; the audit closes after the judge has closed.  ← L63 L181 L181
Context · BOT WORDS: L63 has "and the audit dies" at the push. L181, added by the owner on 12-20, are his later word, and this line is written under them. L63 is his to edit.
→ B5.16 B6.14 B6.19 B7.7 B10.16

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

R4.28 The order of the finished turn: the builder finishes by committing its work; the audit audits it and pushes it; then the audit finishes by making sure the judge finishes its job; the judge makes sure the git accepted the push without errors, flags or fails the CI and CD reports, then pushes the pin, writes its verdict and any provenance, and closes; then the audit closes.  ← L181
→ B6.16 B6.19 B6.37 B7.20 B9.19 B10.15 B10.16

R4.29 Each new turn gets a new turn check list sheet.  ← L182
→ B2.29 B4.22 B6.38

R4.30 At the end of the turn the sheets can be committed and pushed to git by the observer, as basically a log of the turn.  ← L182
→ B4.22 B5.30 B6.38

R4.31 A user who desires to go full agentic for the Arch process can do it from Keel: the Arch agent of Arch does the architecture and the audit of Arch audits that process; when that is done, the orchs, builders, observer, audit and judge of Keel, and the user's custom agents, spin up and start building.  ← L184
→ B2.31 B6.40

R4.32 The user names and passwords are handed to the IDE of the user that is going to spin up the first orch, and the first orch saves those creds to hydrate each agent with.  ← L185
Context · BOT WORDS, open: L43 and L44 have the user spin up the first orch with a button on the build stack; this line of 12-20 has the IDE of the user spin it up. Both are carried.
→ B5.3 B6.39

R4.33 Best case, when the orch gets the creds for a build, it writes the creds into the handler for each agent, so that when the agent is spun up and given its handler it has its creds.  ← L228
→ B2.33 B4.15 B4.25 B5.46 B6.39

R4.34 If someone builds something and then later builds it again, the user can use different creds, and the orch just overwrites them.  ← L231
→ B4.25

R5.1 The person acts only at the start, or when the observer or the orch goes to the person and says there is a problem: we cannot pass this segment.  ← L130
→ B5.21 B8.16 B9.13

R5.2 How free a headless is to run commands is per the user.  ← L132
Context · OWNER WORDS, L132: "Mine run with dangerously bypass permissions on, or Codex YOLO, because I handle most of my governance through the stack."
→ B5.6 B8.17

R5.3 The tighter a user runs the headless workers, the more the user has to be involved: the user has to have an IDE watching, to answer their questions.  ← L133
→ B8.17

R5.4 The Arch stack governs the Arch stack parts; there are parts of the Keel that need governance, and the Keel governs those.  ← L134 L212
Context · BOT WORDS: L134 has what each role may touch on the machine, what must be kept apart and what may leave the machine all in the Arch stack. L212, L213 and L218, added by the owner on 12-20, are his later word, and this line is written under them. By them the machine is one of five places where a permission sits, and the credential system of the Keel should cover it. L134 is his to edit.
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

R5.13 Keel will need a login and permissions for the app: for the human user, to protect the user from having someone hijack their build stack, and for the children.  ← L185
→ B1.24

R5.14 The children could be human, who must have Beta sign-in creds; LLMs are assigned user names and passwords by the user.  ← L185
→ B2.25

R5.15 An account is a person; under the account are its children: the agents, each with a user name and a password the user sets, and people who have their own account.  ← L221
→ B2.25 B4.20

R5.16 Each sign-in has a level, as in Arch: the level says what that sign-in is allowed to do.  ← L222
→ B2.26 B4.20 B7.17

R5.17 Each worker signs in to Keel with its own user name and password: the workers do not share one key.  ← L224
→ B4.20 B5.26 B6.39

R5.18 Keel checks the sign-in on every call and enforces the level there.  ← L225
→ B5.26 B7.17 B8.20 B10.14

R5.19 When Keel and Arch are plugged together, a worker signs in to both with the same user name and password.  ← L226
→ B5.27

R5.20 The LLM is not relied on to follow the handler rules: the Keel governs what the handlers are allowed to do.  ← L185
→ B1.24 B7.17 B8.3

R5.21 The permissions can be changed and added to in settings, so that a user can set up different agentic flows if they want to: it is a settings feature in the login, very similar to the login that is in Arch already. Later the user can change them in the command center, if the user is using the command center.  ← L236 L237 L185
→ B2.27 B5.28 B5.45 B8.25

R5.22 The owner thinks a system has to be planned that marries well here, so that in the Helm a user can set up user names and passwords for their agentic team quickly, copy them all and hand them over to the IDE to start the first orch.  ← L185
→ B5.45

R5.23 If a secure spot were made in the Keel for the creds to go in, the LLM would not have to handle them and would just point the headless to where its creds are; that file would have to be set up so that only the creds that headless needs to see are visible to it.  ← L185
Context · BOT WORDS: this is his "If we made"; L228, written after it on 12-20, gives the best case as the orch writing the creds into the handler for each agent. Both are carried.
→ B5.46

R5.24 A permission sits in one of five places: the Keel, the Arch, the git, the outside things and the machine.  ← L213
→ B3.22 B8.1

R5.25 The Keel place is spin up, spin down, who is alive, the nudges, the flags, starting and stopping the build, and the turn check list. Keel holds that door: it checks the sign-in and its level on every call.  ← L214
→ B5.26 B8.20

R5.26 The Arch place is the lines, the hydration, the expected outputs, the verdicts and the provenance. Arch holds that door, by user name and password.  ← L215
→ B8.21

R5.27 The git place is the commit, the push, the pin and the roll back. The push and the pin are doors of Keel, and the level decides who goes through.  ← L216
→ B5.31 B8.22

R5.28 The outside things are the live host, and later a db, a CRM and so on. Keel hands the creds of an outside thing only to a level that is allowed to use it.  ← L217
→ B2.35 B5.32 B8.23

R5.29 The machine place is the files and the commands on the computer. The Keel's credential system should cover this: Keel writes each headless its own permission settings at spin up, as a setting the user can adjust, turn on, or off. The default is on, and what the settings hold comes from the permissions of the roles.  ← L218 L338
→ B2.34 B5.44 B8.24

R5.30 The save of the creds into a handler is specific to that build: it is not in the global file. The copy of a handler that holds creds stays on the machine and never goes into the git; the handlers in the repo hold no creds.  ← L229 L234
→ B4.15 B4.25

R5.31 The user can cancel those creds from settings at any time; a cancel works on the worker's next call.  ← L230
→ B5.28 B6.41 B9.17

R5.32 The orch is likely not to forget the creds, but it might give the wrong agent the wrong creds.  ← L232
→ B7.18 B9.16

R5.33 Keel catches the wrong creds: when a worker spun up as one role signs in with creds of another level, Keel refuses it and tells the orch.  ← L233
→ B3.21 B8.28 B9.16

R5.34 A user can give different permissions, maybe to the computer, a db, a CRM and so on, for different types of builds.  ← L238
→ B2.27

R5.35 A permission is one role and one thing: allowed or not, and for some things read or write.  ← L241
→ B2.28 B4.21

R5.36 A change to a permission works on the worker's next call.  ← L243
→ B6.41 B9.17

R5.37 The orch can spin up agents and hand them their handler and their hydration, spin down agents that hung or did not die for whatever reason, and see which workers are alive.  ← L245 L246 L247
→ B2.4 B5.33 B8.15 B8.25 B9.18

R5.38 The orch can nudge and flag all workers, and it can stop the build.  ← L248 L249
→ B5.33 B8.25

R5.39 The orch reads the spec blocks, sections, lines, hydration, verdicts, notes, provenance and context, and copies them to hydrate the builder agent.  ← L250
→ B5.13

R5.40 The orch never sees an expected output, because the orch hydrates the builder and what the orch sees can reach the builder. The orch writes nothing in Arch.  ← L251 L252
→ B5.13 B8.27

R5.41 The orch can write any logs that a build requires it to write, and its hand-off.  ← L253
→ B5.41

R5.42 The orch can read the git and move the pin back. It does not commit work and it does not push.  ← L254
→ B5.17 B8.11 B8.25 B8.26

R5.43 The orch has permission to the user names and passwords of the agents of that build.  ← L255
→ B2.33 B7.18

R5.44 The orch, the builder, the audit and the judge each tick their own tasks on the turn check list.  ← L256 L267 L275 L285
→ B5.29 B6.38 B10.17

R5.45 The builder writes the files of the build and uses the tools it needs to build.  ← L258
→ B5.37

R5.46 The builder sets up the CI and CD, which git runs, and sets up the atomic pins.  ← L260 L326
Context · BOT WORDS: L260 has "sets up and runs the CI and CD"; L326, added by the owner later on 12-20, has git run the CI and CD, by the git runners that are built when the CI and CD are made. The line is written under the later prose: the builder sets them up and git runs them. L260 is his to edit.
→ B5.37

R5.47 The builder reads what it is handed and looks things up through its pins only. It reads provenance, and it never sees an expected output.  ← L261 L262
→ B5.40 B8.27

R5.48 The builder pins its work to the lines it built.  ← L263
→ B5.37

R5.49 The builder can nudge the audit and the orch, and flag. It cannot spin up or spin down anyone.  ← L264 L265
→ B5.34 B8.25

R5.50 The builder has no creds to an outside thing, unless the build needs one, such as a db for a db build.  ← L266
→ B5.32

R5.51 The audit pushes the work: it is the only role that pushes work. It does not commit work, does not move the pin and changes no file of the build.  ← L270 L271
→ B2.10 B5.31 B8.11 B8.25 B8.26

R5.52 The audit reads the lines, the expected outputs, the verdicts and the history. It adds provenance on any line; it gives no verdict and changes no line.  ← L272 L273
→ B5.38 B8.27

R5.53 The audit can nudge the builder, the judge and the orch, and flag.  ← L274
→ B5.34 B8.25

R5.54 The judge can see the expected outputs, and it can test live: it has the creds to the live host.  ← L277 L278
→ B5.32 B8.27

R5.55 The judge reads that the git accepted the push, and reads the CI and CD reports: it flags or fails them.  ← L279 L181
→ B5.17 B6.16 B7.20 B9.19 B10.15

R5.56 The judge can push the pins in the git, and roll back.  ← L280
→ B5.17 B5.31 B7.20 B8.11 B8.25 B8.26

R5.57 The judge writes its judgement in Arch, and provenance in Arch on the line or lines that need it; in standalone mode, in a standalone build, it writes them in a log file.  ← L281 L282
→ B4.24 B5.39

R5.58 The judge changes no file of the build. It can nudge the audit and the orch, and flag.  ← L283 L284
→ B5.34 B8.25 B8.26

R5.59 The observer can see which agents are alive, where they are working and what they are working on.  ← L287
→ B4.26 B5.35

R5.60 The observer reads every nudge and every flag that passes, so that it can catch the one that was not sent, and it reads every turn check list and every tick.  ← L288 L289
→ B4.26 B5.35 B10.17

R5.61 The observer can nudge the judge, the builder or the audit if it sees a problem that needs to be corrected in the process of that turn: an agent skipped a tick on the check list, did something that was not asked for, or clicked a tick that was not completely finished. It can nudge the orch.  ← L290 L291
→ B5.35 B6.42 B8.25

R5.62 The observer can spin up an orch only, and only when no orch is alive. It cannot spin down anyone unless all orchs are dead.  ← L292 L293
→ B5.35 B8.25 B8.31

R5.63 The observer cannot write to Arch: it reads only, and it never sees an expected output.  ← L294
→ B5.40 B8.27

R5.64 The observer can read all of the git. It can commit and push only the check list, and it changes no file of the build.  ← L295 L296
→ B5.30 B8.25 B8.26

R5.65 When a user goes full agentic, the Arch agent holds its Arch level and writes the lines in Arch.  ← L298
→ B5.36 B6.40

R5.66 In Keel the Arch agent can edit the turn check list, nudge and flag. It touches nothing in the git and nothing on the machine.  ← L299 L182
→ B5.29 B5.36 B8.25

R5.67 The user can do everything in Keel: sign in, make the sign-ins, set every permission, edit the turn check list, and start and stop the build.  ← L300
→ B5.28 B5.29 B8.25 B8.29

R5.68 A person under the user gets what the user gives.  ← L301
→ B5.28 B8.29

R5.69 Whether the doors hold when a user turns the machine settings off is personal preference.  ← L402
→ B8.30

R5.70 The owner always runs with bypass permissions on. He would rather govern than permit. Other users might be different.  ← L403
→ B8.30

R5.71 The owner does not think git ever kills a headless.  ← L405
→ B8.31

R5.72 The orch starts a headless and can kill a headless. The observer can kill a headless. The headless can kill themselves.  ← L406
→ B8.31

R5.73 The owner thinks it is a moot point: he thinks claude -p dies on output.  ← L407
→ B8.31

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

R6.9 A block can be one line when the build requires, kept line by line if it can be; sometimes one line cannot be built or should not be built by itself and six or ten lines have to be built together, and sometimes it makes more sense to build a whole section.  ← L82 L83
→ B4.5 B6.9

R6.10 A section is normally a full section of the spec, like S1, S2 or S3, often a component, a middleware, a front end or a piece of the back end; a section can be whatever the spec says.  ← L85
→ B3.9

R6.11 A handoff is what one LLM hands off to another LLM.  ← L175
→ B3.11 B4.17

R6.12 What a turn leaves behind and what a finished build leaves behind are whatever the blueprint and the spec say: the names of the files, what touches what and what is wired to what.  ← L139
→ B3.16 B4.18

R6.13 Where the built code lands is named in the blueprint and the spec; in the owner's builds it lands in his git repo.  ← L140
→ B3.16

R6.14 Keel has a git; the git name for the repo is Keel.  ← L156 L183
Context · OWNER WORDS, chat 12-20 02:30, not yet in the prose: "ts strict or rust for keel, and then what ever is needed for the web app part to fit in the web site. repo Keel in git"
→ B3.15 B3.17 B3.18 B10.7

R6.15 The owner said the repo Keel would be on the git on the hp or hp2; while the build is being built, its commits and pushes are in GitHub, Thesis-Web/Keel, via the SSH alias Thesis-Web.  ← L183
→ B3.20

R6.16 The owner genuinely uses git, not GitHub, unless he needs the runners or GitHub apps specifically for a build; in this case he does not think he needs them.  ← L183
→ B3.20

R6.17 When Keel is finished, the remote can be checked out to GitHub, which is fine: the owner's user name for GitHub is Thesis-web, and the machines have an SSH to it via an alias.  ← L183 L183
→ B3.20

R6.18 The roles are a list: the orch, the builder, the audit, the judge and the observer are the start; a user adds a role, a custom agent, and names its handler.  ← L239
→ B2.28 B3.21 B4.21

R6.19 The things a role can be allowed to use are a list: Keel, Arch, the git and the live host are the start; a user adds a thing, such as the computer, a db or a CRM, and its creds.  ← L240
→ B2.28 B2.35 B4.21

R6.20 A flow is a saved set of permissions: the owner's typical stack is the first one, and a user can keep several, one for each type of build.  ← L242
→ B2.28 B4.21

R6.21 The builder runs on Opus 5.5: it burns the most tokens and writes the tests first, so it needs strong coding at half the Fable price.  ← L350 L351 L352 L353 L354
Context · BOT WORDS: L350 to L381 came into the prose as a table, one prose line for each line of it; the rule lines between the roles (L355, L361, L368, L376) are pinned by nothing.
→ B2.38

R6.22 The judge runs on Fable 5.2: it is the gate, a wrong pass is the most expensive mistake in the build, and it burns less than the builder.  ← L356 L357 L358 L359 L360
→ B2.38

R6.23 The observer runs on Opus 5.5: it lives longest, about 100,000 tokens, and has to catch cheating, so it needs judgement, but the burn rules out Fable.  ← L362 L363 L364 L365 L366 L367
→ B2.38

R6.24 The orch runs on Sonnet 5.5: its paths are simple, though it still decides the block and the hydration. It is moved to Opus if builders start failing on thin hydration.  ← L369 L370 L371 L372 L373 L374 L375
→ B2.38

R6.25 The audit runs on Sonnet 5.5: Prettier, lint, types, push, and watching the judge finish are mostly mechanical.  ← L377 L378 L379 L380 L381
→ B2.38

R6.26 The block is what the orch decides is the most logical next part of the build that should be built: it might be because many lines require the same service to restart, or many lines require the same basic testing, or they all belong to the same type of function.  ← L82
→ B6.47

R7.1 Before the push, the audit looks for whether the commit is set up to pass the git: it reads the commit and runs the Prettier, lint and type checks on it, not the tests; it just makes sure the commit will go in in the correct form factor.  ← L64 L181 L269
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

R7.7 Git runs the CI and CD: the git runners are built when the CI and CD are made, and git tests the code, the lint, the strict types, Prettier and so on.  ← L326
→ B10.18

R7.8 Git is the choice because it takes faking the tests out of the hands of the agents.  ← L327
→ B10.18

R7.9 The CI tests are made and put in git, and then the builder makes all the code, in that order, such that the builder is not making the test to pass its own code.  ← L328
→ B10.19

R7.10 Once the test is made, the builder cannot change it without permission from the owner.  ← L329
→ B10.19

R7.11 The owner does not like tests that take a year to finish: in his builds, often more tests are written for each block, such that the block has its own test, and the global end to end is run only at the end of the sections, so that a turn does not have to wait on the end to end.  ← L332
→ B10.20

R7.12 The order is the git tests for each turn, additive, then the git tests for that section; the end to end is the section tests.  ← L333
→ B10.20

R7.13 The section tests are designed to test that the section works correct to the form, fit and function of that section: when the section is, say, a middleware router, its test is that the router does everything it is supposed to do. The section test is run only once the turn tests turn green.  ← L334 L335
→ B10.21

R7.14 From then on the turn tests in that section are not run, only the section test, unless the section test turns red: then the turn tests are run to see which turn or turns are broken and need to be fixed.  ← L336
→ B10.21

R7.15 For now, the builder makes all the tests first, before it builds any code; then it builds the code and commits it. It can use its own tests to check its own code before it commits it.  ← L330
→ B10.19

R7.16 Sometimes the owner uses a test building agent for this, in harder builds; this build is not that hard, so the builder does it.  ← L331
→ B10.19

R7.17 A spec line never passes when it is pinned only to a blank file or a stub. The owner is not sure how that would ever happen, but no.  ← L345
→ B10.22

R7.18 The things to catch every time with git are orphans (not wired), stubs, faked, wrong code (outside spec), invented (beyond spec) and placeholders.  ← L347
→ B10.23

R7.19 There is more than this on different builds, such as scope drift.  ← L348
→ B10.23

R7.20 The aim is to catch these with the Arch, Keel and git processes. That is one of the purposes of the entire system.  ← L349
→ B10.23

R7.21 Tests in git is a spec file line, not a program file.  ← L395
→ B10.25

R7.22 It should be in the guide list and the cut list, as something different builders should try.  ← L396
→ B10.25

R7.23 As a program path that is available to turn on and off, the owner agrees: in the Keel spec that is fine. But it needs an on off switch in settings.  ← L397
→ B10.25

R7.24 The orch has to come to the owner, via the IDE or the Helm, to tell him that a test is made wrong: they cannot fix it without a user okay.  ← L398
→ B9.20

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
Context · BOT WORDS: L182, added by the owner on 12-20, says the command center does not have its naming yet and is likely Helm, and L186 to L196 call it Helm. L23 has "we call the command terminal the Bridge" and is his to edit.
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

R8.17 Later the turn check list will connect to the command center, which does not have its naming yet and is likely Helm: maybe the sheet is reactive, so that a change in the sheet in the build stack reacts to a change on the Helm. That is later.  ← L182 L182
→ B3.13 B5.45

R8.18 The build is built live: as the parts of the build are live, the audit, the judge, the observer, the builder and the orch, they are put into the build process of the system and used to build the rest of the system.  ← L382
→ B10.24

R8.19 This is the first live deployed friction test: Keel actually finishing the build of itself. The IDEs will stick around to help if needed.  ← L382
→ B10.24

R8.20 The turn check list was the ask of the owner. It is one of the things the observer and the Helm watch.  ← L400
→ B6.43

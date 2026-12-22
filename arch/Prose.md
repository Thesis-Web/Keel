# Keel · Prose

L1 # L1 Keel
→ R1.1

L2 ## L2 What Keel is

L3 L3 Keel is a build stack, and it could be a separate product. It has the handlers, the two orchs and the observer.
→ R1.1 R1.11 R2.8

L4 L4 Keel is basically the hydration and the blink from the Cortex system, done all by LLM handlers. It is the idea and the concept of them, not the actual code that makes Cortex.
→ R1.4

L5 L5 Its name is written Keel, K-E-E-L. All caps is fine.
→ R1.2

L6 L6 Its description is: the build stack that steadies the ship for the build.
→ R1.3

L7 L7 Keel is a build stack: it handles the build and it orchestrates the build.
→ R1.1

L8 L8 The build stack is where all the handlers are, the GitHub apps if you want to use a GitHub app, and all of the things that allow you to build agentically.
→ R2.18 R3.4

L9 ## L9 Who it is for

L10 L10 The build stack is for the agentic workers. It is the stack that allows them to work together on the project.
→ R1.5

L11 L11 It allows them to be headless workers, and it allows them to be context irrelevant: their context can be wiped over and over and they just keep on building.
→ R1.6

L12 L12 Keel is not generally operated by humans. Keel is generally operated by agentic workers.
→ R1.7

L13 L13 My typical stack for Keel is a builder, or sometimes two, an audit, a judge, an observer and two orchestrators. I call the orchestrators orchs, spelled o-r-c-h-s.
→ R2.8 R2.9 R2.10 R2.11 R2.14 R2.15

L14 L14 These are the base handlers that we put there. The user can add agents: custom agents with their own roles and their own handlers. That is why I say "etc." in the list of roles.
→ R2.8 R2.17 R3.62

L15 L15 The user can adjust the process in the build stack so that it is customized to them or to that build. It can be a 15 agent build, a 50 agent build or a 100 agent build.
→ R3.63

L16 L16 Many different handlers can be built. The ones I am laying out are the ones I typically use.
→ R3.62

L17 L17 We are building a framework and a structure so that people who do not know how to do this have somewhere to go to build agentic workers and learn how. We will probably have learning on how to build them, and we might end up with a library of workers that a user can add.
→ R1.8 R1.9

L18 L18 We do not supply the models. The user pays for the models. We are just the structure and the processes.
→ R1.10

L19 ## L19 Keel, Arch and the Bridge

L20 L20 The Arch stack is a component, Keel is a component and the command center is a component. Each one can do its own job on its own. Together the three basically make the Cortex.
→ R1.12

L21 L21 It is an LLM cortex, 100% driven by LLMs. That is not how we designed Cortex to be built. It will work, but it will not do the same thing deterministically, so more LLMs have to be involved, and every LLM is a risk for drift, invention and hallucination.
→ R1.13

L22 L22 When LLMs do everything, we do not need as many deterministic runtimes, packages and components, because the LLMs can be the orchestrator, the compilers and the builders.
→ R1.14

L23 L23 The command center is what we build next. In this environment we call the command terminal the Bridge.
→ R8.6

L24 L24 The Bridge is the screen the user watches. It watches all of it: the user sees the token counts, what is going on in the build stack and what is going on in the Arch stack.
→ R8.6

L25 L25 From the Bridge the user can click a button to go to the build stack, which they should not really need if everything is going well, and click a button to go to the Arch stack, which they will probably do more often.
→ R8.7

L26 L26 I generally operate from the token page, and I can look at the Arch page just as easily. I do not look at the build stack much. There is not much to look at there.
→ R8.9

L27 L27 The build stack can stand alone: somebody can use it with their own architecture documents.
→ R8.10

L28 L28 If you are not using the Arch stack, you upload your own architecture documents to an Arch reader. The Arch reader can be part of the build, so that the build stack can stand alone.
→ R2.19 R3.65

L29 L29 Generally Keel just connects to the Arch stack, and the builders, the judges and everybody else go straight to the Arch stack as it sits and build off it as it is designed to be built off.
→ R2.4 R8.11

L30 L30 The build stack does not really hold persistent state. The persistent state is held in the architecture documents.
→ R6.1

L31 L31 Between the Arch stack and the git is the provenance and the persistent memory for the models.
→ R6.2

L32 L32 You could have a different Keel, or a different Keel setup, for a different build type, because you might have different handlers and different workers for a website, software, tooling or a movie editor.
→ R3.64

L33 ## L33 Where it runs

L34 L34 The build stack lives in the ExNulla system. It is a web app on the server that serves the ExNulla site, which is the droplet, at least for now.
→ R2.1 R3.1

L35 L35 Right now it is developmental tooling, to see if anybody wants to use it. If a lot of people use it, it might become a Kubernetes stack or something like it.
→ R1.15

L36 L36 Its page is in the ExNulla environment. It has the same feel as ExNulla and the same feel as Arch, with the shortcuts visible.
→ R2.2 R3.2

L37 L37 There will be some code: some runtime code, an array, some HTML, because it is a web app. But the majority of the build stack is LLMs and handlers, so it is not a lot of code.
→ R2.1 R3.3

L38 L38 It is a very simple build: a bunch of LLM handlers, and basically a router and an orchestrator. The LLMs do 95% of the work, and it is all in their handlers.
→ R3.3

L39 L39 The model lives on the user's machine and reaches the web app through an API. I think the model builds whatever it builds on the user's machine. I have never done it this way. We might need an MCP adapter, or something like it, to let it link to a browser.
→ R3.5 R3.6 R3.6

L40 ## L40 Starting a build

L41 L41 The builder builds off the engineering spec. That is the builder's file.
→ R3.22

L42 L42 The spec stack that starts the build is the live spec stack, up in its environment. It is not loose documents.
→ R4.3

L43 L43 The user says go: the user spins up the first orchestrator and says go.
→ R4.2

L44 L44 That is part of the command center. But since the build stack stands alone, there is a button on the build stack that the user pushes to spin up the first orchestrator.
→ R2.2 R4.2 R8.8

L45 L45 Keel only runs when it is started.
→ R4.1

L46 L46 It is a fair thing to have that a user could start it and have it wait for the Arch stack to be ratified, and then it takes off. That is not how I do it: I oversee my architecture by hand, because the better the architecture is, the better the build goes.
→ R4.5

L47 L47 When the user starts the build, the user hands the sign-ins to the orchestrator, and the orchestrator puts them in its handler. We normally do not put passwords in durable memory.
→ R2.5 R4.4 R5.6

L48 L48 Each role signs in to Arch: the builder, the judge, the audit and whoever else. If I add agents, I sign them in to Arch.
→ R5.5

L49 ## L49 The two orchs

L50 L50 There are always two orchs alive, because we always need somebody alive to keep the build going. With one orch, if the orch and the observer died at the same time, nobody would be alive to start anybody.
→ R3.14

L51 L51 The first thing the first orchestrator does when a build starts is start the second orchestrator. The second one hydrates on its handler and then sits idle.
→ R4.6

L52 L52 The first orchestrator starts the build and does its job. When it dies, the second orchestrator is promoted, and the first thing it does is spin up another orchestrator, which sits and waits.
→ R4.7

L53 L53 The orchestrator's job is just to orchestrate the runs: to make sure every new headless has the handler it is supposed to have, and whatever little hydration it needs to understand what it is supposed to do. The handler should handle most of that.
→ R3.15

L54 L54 The orchestrator is the one that tells the workers what they are supposed to be doing. It designs the run.
→ R3.16

L55 L55 The live orch spins up the next builder before it dies, because it is carrying the string along. The new orch is then the one that spins up the judge and the audit, and the next orch, and so on. It is a loop.
→ R4.14

L56 L56 If for one reason or another all the orchs are dead, it falls back on the observer to keep the build going: the observer spins up an orch and hydrates it enough to know what block it is on, and that orch handles the next block.
→ R3.58

L57 L57 In theory the orchestrator and the observer are stationary.
→ R3.21

L58 ## L58 The turn

L59 L59 The orchestrator hydrates the builder, and the builder goes off and does the builder's thing. Then the orchestrator hydrates the judge and the audit.
→ R4.9

L60 L60 The builder is hydrated on the block it is on, and that is simply a line number: go to Arch and hydrate on the spec line number that is the block for this turn.
→ R3.23

L61 L61 The hydration blocks are in the spec already.
→ R6.6

L62 L62 The builder hydrates, builds its block and commits it to git. Then it dies.
→ R3.26

L63 L63 As soon as it is committed, the audit audits that commit, before it is pushed. If the audit passes it, it is pushed to git, and the audit dies.
→ R3.31 R4.10

L64 L64 What the audit looks for at this point is whether the commit is set up to pass the git: does it have Prettier, does it have lint, does it have whatever it needs to pass the git.
→ R7.1

L65 L65 The audit keeps everything in line from the run's side: it makes sure the judge did its thing, and it makes sure the proposed code will be accepted by the git.
→ R3.32

L66 L66 Then the judge judges it against the expected output, and the judge judges it live. That is why it is pushed to git: so that the judge can run it live.
→ R3.36 R4.11

L67 L67 The judge has an expected output, or more than one if it is judging a block of more than one line.
→ R3.37

L68 L68 If it does what it is supposed to do and passes the expected output, the judge writes the verdict, the Arch stack is indexed, and the build goes to the next block.
→ R3.38 R4.12

L69 L69 If yes, the pin is pushed in the Arch and in the git, if that has not been done already, and the orch hands off to the other orch.
→ R4.13

L70 L70 There is no handoff between the workers. Each one does its job and dies. Those that can write provenance write provenance, and they write context if there needs to be.
→ R3.11 R3.12

L71 L71 Nothing is on timers. There can be flags, and there can be nudges, where each one nudges the next. We are not going to sit and wait on timers for hours. All of this happens fast, as fast as LLMs go.
→ R4.19

L72 L72 The observer catches it if somebody does not nudge somebody, and jumps in and nudges him: it is your turn.
→ R3.52

L73 L73 A headless worker gets only one turn. As soon as it is done, it dies. While it is alive it can be idle, but it can never take another hydration.
→ R3.8

L74 L74 A worker can talk out. We generally do not want the workers talking back and forth with each other directly.
→ R3.13

L75 ## L75 The order of the judge and the audit

L76 L76 We have tried it both ways, with the judge before the audit and with the judge after the audit. When the judge goes before the audit, the judge always forgets to test it live.
→ R7.2

L77 L77 Generally we use atomic pins in the git: we push it live, and we roll it back if it fails.
→ R2.13 R3.60

L78 L78 Either way is fine. It does not have to be the audit, then the push, then the judge, as long as the judge really judges it live.
→ R7.2

L79 L79 On my builds it is commit and push on every block. Some people might not want that: maybe a builder may only commit and somebody else has to push. That is part of the Arch stack and how the spec is written.
→ R5.12

L80 ## L80 The block and the section

L81 L81 A block is whatever has to be built so that the judge has something to judge.
→ R6.8

L82 L82 A block can be one line when the build requires. Sometimes one line cannot be built or should not be built by itself and six or ten lines have to be built together, and sometimes it makes more sense to build a whole section. That is why we call it a block. It's the block that orch decides is the most logical next part of the build that should be built. It might be because many lines require the same service to restart, or many lines require the same basic  testing, or they all belong to the same type of function.
→ R6.9 R6.26

L83 L83 We like to keep it line by line if we can.
→ R6.9

L84 L84 It is the orchestrator's job to decide how much is a block, and what the builder has to be hydrated on so that it can complete a build to an expected output that can pass.
→ R3.17

L85 L85 A section is normally a full section of the spec, like S1, S2 or S3. A lot of the time that is a component, a middleware, a front end or a piece of the back end. A section can be whatever the spec says.
→ R6.10

L86 L86 Easy turns are fast and hard turns are slow. A big block of ten or fifteen lines built together is a lot slower than one easy line.
→ R8.14

L87 ## L87 The builder

L88 L88 The builder builds the spec.
→ R3.22

L89 L89 The builder is permitted to go through the pins to look things up, but only through the pins. It is never allowed to read the entire documents, and never the entire spec document. It reads what it is handed, and it uses its pins to look at what it needs.
→ R3.24

L90 L90 The builder is allowed to use whatever it has to out in the world, tools and so on, to build the thing. It is not allowed to go rummaging around in all the files or in the git.
→ R3.25

L91 L91 If the builder does not have enough hydration to build the block, we will know, and we adjust the spec so that it does. Sometimes adjusting is just the judge giving a verdict that says it was built wrong, and why, in the provenance. The audit can also give provenance that says what was done wrong and why.
→ R4.18

L92 L92 When a builder did not build the block correctly, that builder dies, and a new builder is spun up and handed the same block again, with the provenance and the verdicts, so that it knows what went wrong and what not to do.
→ R4.16

L93 L93 If it fails three, four or five times, there is just more provenance and more verdicts to help the next builder build it correctly. Four or five passes are not unheard of, when a builder tries to cheat or work around something, or is blocked by a guard rail. It has to be hydrated differently or try something different.
→ R4.17

L94 L94 The builders can normally write a gap and contra-diff log in the build stack, and it is committed to git.
→ R2.16 R3.28

L95 L95 A build log is fine. It is held in the build stack and committed to git.
→ R2.16 R3.29

L96 L96 The audit, the architect and the judge can write provenance and context into the Arch stack.
→ R5.8

L97 L97 There may be an architect live in the build stack, who can work in the Arch stack as the build goes.
→ R2.20 R3.66

L98 ## L98 The audit and the judge

L99 L99 When the audit finds something, it writes provenance. Sometimes it can nudge the judge, but not very often.
→ R3.33 R3.34

L100 L100 An audit nudges a judge when the observer has nudged the audit about something that is the judge's job. The audit nudges the judge before the audit dies: the observer said this, it is your job, did you do it?
→ R3.34

L101 L101 The judge does not need to talk back to the audit. It takes it in and does what it is supposed to do, or writes in the provenance that it was done or did not need to be done.
→ R3.41

L102 L102 The observer is the one that normally talks to the others.
→ R3.53

L103 L103 The audit's job ends at the git, and at writing provenance if it needs to. The judge's job ends at the verdict, and at provenance if it needs to.
→ R3.35 R3.42

L104 ## L104 The verdict and the pin

L105 L105 Where the current state and the proposed one differ, which one wins is the judge's decision: which is progression and which is regression.
→ R3.40

L106 L106 The judge's verdict can be: regression, which is bad; progression, which is still not complete but better than what we have; correct; superseded, which is correct but has things added that were not scoped, so it is still wrong; or plain wrong, completely out of scope.
→ R3.39

L107 L107 My builds use atomic pins: a pushed build that failed live testing has its pin moved back, and the block is run again.
→ R2.13 R4.15

L108 L108 The orchestrator moves the pin back, because the orchestrator sees that the verdict was a fail, or was progress but not a full pass.
→ R3.19

L109 ## L109 The observer

L110 L110 The observer is the watcher. It watches over the entirety of the build.
→ R3.44

L111 L111 It is called the observer, but it is more like a watchdog. It watches the processes and says something when it sees something wrong that something else did not catch: a workaround, a skipped spec line, a passed turn that was wrong, anything that is cheated, not wired or not observed live. It says: judge, audit, you have a problem here, you need to check it out.
→ R3.44 R3.45

L112 L112 It also catches a judge that passed something that should not have been passed, and an audit that did not catch something, so that the git failed and it was still pushed and nobody said anything.
→ R3.46

L113 L113 An observer observes and then takes action if something is wrong. The observer gets written wrong when it is written as just an observer, whose whole job is to look.
→ R3.47

L114 L114 The observer has to be quick: it has to say it before they die, because the workers, the judges and the orchestrators all die.
→ R3.48

L115 L115 The observer is the only one that stays alive for more than one turn, so it holds the largest scope of the build. It is the only one that sees more than one slice of the project.
→ R3.49

L116 L116 We try to run an observer to about 100,000 tokens.
→ R3.50

L117 L117 My builds are generally in sections. If a section is small and the observer does not burn 100,000 tokens, that observer is there for the whole section.
→ R3.50

L118 L118 The orchestrator does not hydrate an observer on every turn. It hydrates an observer only when the observer handed off to it.
→ R4.21

L119 L119 When the observer hits 100,000 tokens it hands off to the idle orch, while that orch is idle. Then the observer dies, and the orch spins up a new observer and hydrates it with the handoff and the observer's handler.
→ R4.20

L120 L120 An observer never dies in one turn: once an observer is spun up, it never dies before the builder, the audit, the orchestrator and the judge of that turn. Sometimes that requires the observer to stay alive a little longer than 100,000 tokens.
→ R3.51

L121 L121 In a very simple build there might be only one observer. In a very complicated build there might be 500 observers through the course of the build.
→ R8.16

L122 L122 Builders normally burn the most tokens, followed closely by the judge and the observer. Observers burn a lot in a 10 or 15 agent build, because they have so much to look at.
→ R8.15

L123 L123 When something goes wrong, such as a death that was not planned, the observer sees it and notifies the orchestrator, and the orchestrator spins up whoever died. We do not see this very often.
→ R3.20 R3.54

L124 L124 What we see more often is a builder or another worker that stays alive too long: it does not die after its turn, or it does not do what it is supposed to do, and it spins out and eats tokens. The observer tells the orchestrator that this worker is off the ranch and has to be killed.
→ R3.55

L125 L125 In that case we might lose whatever is in that turn, because we cannot trust anything in a turn when a worker goes rogue.
→ R4.22

L126 L126 The observer might also catch a builder going to a drive it is not supposed to go to, or trying to source data in a database.
→ R3.56

L127 L127 The observer makes sure the workers are doing what they are supposed to be doing.
→ R3.57

L128 L128 The pre-written observer handler will be correct, because of the spec stack we are creating. If somebody changes it, that is their problem.
→ R3.59

L129 ## L129 The person

L130 L130 The person acts only at the start, or when the observer or the orchestrator goes to the person and says there is a problem: we cannot pass this segment.
→ R5.1

L131 L131 From the Bridge I can see that somebody is over budget, or that something is wrong in the build.
→ R7.6

L132 L132 How free a headless is to run commands is per the user. Mine run with dangerously bypass permissions on, or Codex YOLO, because I handle most of my governance through the stack.
→ R5.2

L133 L133 The tighter a user runs them, the more the user has to be involved: the user has to have an IDE watching, to answer their questions.
→ R5.3

L134 L134 What each role may touch on the machine, what must be kept apart and what may leave the machine are all in the Arch stack. The Arch stack governs. If it is not in there, it should be.
→ R5.4

L135 L135 The builders commit, push and roll back on the user's GitHub, git or GitLab. The link is set up by the user.
→ R2.3 R2.3 R3.30

L136 L136 A user sets up the creds. I use an SSH alias. GitHub and GitLab can also be reached through their APIs, and git is on the local machine.
→ R5.7

L137 L137 The judge tests live. We normally have a sandbox for that in the build stack, so that the judge does not have to be wild on the machine. That sandbox would probably live in the web app.
→ R2.12 R3.43

L138 ## L138 What is left behind

L139 L139 What a turn leaves behind and what a finished build leaves behind are whatever the blueprint and the spec say. The names of the files, what touches what and what is wired to what are all named in the blueprint and the spec.
→ R6.12

L140 L140 Where the built code lands is named in the blueprint and the spec. In my builds it lands in my git repo.
→ R6.13

L141 L141 I would keep the outcome of a turn in git. You commit and you push, and the outcome of the turn is sitting there in git, and you go to git to bring it back for the judge. Maybe there is a better way. Otherwise you end up with stray orphan files everywhere, and the build loses its tree and its process.
→ R4.27

L142 ## L142 When it stops

L143 L143 If the model's usage limit is hit in the middle of a turn, the build freezes. When one model is used for everything, everybody dies. Arch does not lose it and git does not lose it, so the build is not lost. We wait for the limit to come back.
→ R4.23

L144 L144 If Arch cannot be reached, we cannot build in this system, unless we have a copy of the Arch stack's files and an Arch reader to load them into.
→ R8.12

L145 L145 If the build stack and Arch are both web apps on the same server, then when Arch is down the build stack is probably down too.
→ R8.13

L146 L146 A build can be stopped, but it is hard to stop in the middle of a turn. If you stop a builder in the middle of a turn, what it was working on is most of the time no good: you eat that, or you wait until the builder or the judge is done.
→ R4.24

L147 L147 The best time to stop a build is right after the orchestrator has spun up the other orchestrator, when nobody is alive except the two orchestrators and the observer and they are all idle.
→ R4.25

L148 L148 In an emergency you stop it in the middle, and you lose whatever you were in the middle of.
→ R4.26

L149 L149 There can be a stop button on the Bridge, and a button on the build stack itself, for when you build from the build stack without the Bridge or Arch hooked up.
→ R2.2 R8.8

L150 ## L150 Building Keel

L151 L151 We build Keel first. Then we build the Bridge or Pulse.
→ R8.1

L152 L152 We are not building Keel just to run Pulse or the Bridge.
→ R8.2

L153 L153 The earlier line about my hand-done audit handlers being done with Pulse is wrong: I was talking about something else.
→ R8.3

L154 L154 There is no trial stack. We run a build and see what happens, and we deal with the friction and fix it.
→ R7.4

L155 L155 Keel is not tried with a fake headless. Faking live is a workaround. It is built live.
→ R7.5

L156 L156 Keel has a git. It goes live with atomic pins, and it is pinned back atomically if it is bad.
→ R6.14 R7.3

L157 L157 The atomic pin is what we use in the ExNulla site. I want to say it is a SHA-256 pin. Look at the git of the ExNulla site to explain it. We may have used it in the Thesis web or Thesis coin site too.
→ R3.61

L158 L158 Keel does not use the Nexus orch. The Nexus orch was a lexicon, database-driven, deterministic runtime engine, with verbs. It should work, but the LLMs could not build it very well. It is complicated, and it would make this build a lot harder than it needs to be. We can always add it later if we want to.
→ R8.5

L159 L159 Done looks like a build stack that can build a spec file and get an output that is correct and finished.
→ R1.16

L160 L160 We build the first version and go from there.
→ R8.4

L161 ## L161 What a worker must never do

L162 L162 A worker cannot build off spec, and it cannot go rogue.
→ R5.9

L163 L163 A worker cannot do somebody else's job. A worker cannot live forever. Workers have to work their blinks and do everything the way it is supposed to be done.
→ R3.9 R5.10

L164 ## L164 Words

L165 L165 A turn for a builder is a hydration and an output.
→ R3.27

L166 L166 A turn for an observer is a section or 100,000 tokens.
→ R3.50

L167 L167 A turn for an orchestrator is hydrating the workers and seeing them through until that turn is done: the builder did his job, the audit did his job and the judge did his job.
→ R3.18

L168 L168 Orch means orchestrator.
→ R2.14

L169 L169 A worker and a headless are the same thing: an LLM that is there to be controlled by a handler.
→ R2.7

L170 L170 A handler is a document that runs the LLM. It handles the LLM. Some people call it a wrapper. An agentic handler is the same thing as a handler.
→ R2.6 R3.7

L171 L171 Hydrate is what happens when you start your turn. It is how a worker gets on scope.
→ R3.10

L172 L172 The hydration block is in the spec stack.
→ R6.6

L173 L173 A blink is one full turn. A full blink and a blink are the same thing: you open the turn, you hydrate, you do your work, you finish your turn and you die.
→ R3.9

L174 L174 Promoted means you were sitting idle, waiting for your turn, a twin of somebody who was already doing your exact job, and right before they die they promote you.
→ R4.8

L175 L175 A handoff is what one LLM hands off to another LLM.
→ R6.11

L176 L176 In the Arch stack, prose is law. The outline is law under the prose. The blueprint is law under the outline. The engineering spec, which I often call the spec, is the builders' build sheet: it is what they build off.
→ R5.11

L177 L177 Every section and every line is pinned together, so that a worker can go from one document to another without having to read all of the documents.
→ R6.7

L178 L178 The outcome is what we are trying to build: it is derived from the prose, the outline, the blueprint and the engineering spec. It is the product the work is supposed to build.
→ R6.5

L179 L179 State is where we stand right now: not where we were five minutes ago, and not where we will be in ten minutes.
→ R6.4

L180 L180 Provenance is history. It is memory. It is what we use to hydrate the LLMs, so that they know they have done this before and that what they did was wrong, or sometimes right.
→ R6.3

L181 The order of the finished turn....  a builder finishes by committing its work, An audit pushes that work after auditing it to make sure that it is setup to go into git. Basically, looks for the prettier, lint, type things, not the tests, just makes sure the commit will go in in the correct form factor, then audit finishes by making sure the judge finishes it's job, which is makes sure the git accepted the push without errors, flags or fails the ci cd reports, then the judge pushes the pin, writes his verdict and any providence, closes , then audit closes.
→ R3.32 R4.10 R4.10 R4.28 R5.55 R7.1

L182 It might be easier to have a turn check list sheet with ticks on it (that later will connect to the command center) so that as the turn goes on each handler ticks their finished task, and each new turn gets a new sheet, these sheets can be committed and pushed to git at the end of the turn by the observer as (basically a log of the turn) (nothing is written on them by the handlers) its just a check list that they did the things they should do, this sheet is editable by the user or arch and maybe reactive such that later when the command center (doesn't have naming yet, likely Helm) is built a change in the sheet in the builders stack reacts to a change on the "Helm" ... that is later though...
→ R2.24 R3.67 R3.68 R4.29 R4.30 R5.66 R8.17 R8.17

L183 Where is the remote of the repo Keel? The git name for the repo will be Keel , second for Keel it will be on the git on the hp or hp2... my username for gh is Thesis-web and the machines have an ssh to it via an alias... I genuinely us git not github unless I need the runners or github apps specifically for a build. In this case I don't think I need them so the while the build is being build it's commits and pushes are in git hub Thesis-Web/Keel via ssh alias Thesis-Web.... When finished we can checkout remote to gh that is fine...
→ R6.14 R6.15 R6.16 R6.17 R6.17

L184 Where does a build read its handlers from? Keel is a separate application from ARCH it can stand alone, but it's built to plug into ARCH directly, also. So ARCH Handlers can be copied onto Keel. This way if a user desires to go full agentic for the ARCH process they can from Keel.... where as the ARCH - Arch agent does the architecture, the ARCH - audit ... audits that process, When done the Keel Orchs, builders, observer, audit, judge, (users custom agents), spin up and start building
→ R1.17 R2.26 R4.31

L185 In case I didn't say this... Keel will need a login permissions for the app (human user (this is to protect the user from having someone hijack their build stack) and the children (could be human (must have a Beta Signin creds) (llm's are assigned usernames and p/w by the user). Those are handed to their ide that is going to spin up the first orch who saves those creds to hydrate each (agent) with.... I think we have to plan for a system that marriages well here, so that in the "Helm" a user can setup user name and p/w's for their agentic team quickly and copy them all and hand over to the ide to start the first orch. If we made a secure spot for these to go in the Keel then the llm doesn't have to handle them and just point the headless to where it's creds are.. but that file would have to be setup such that only the creds that headless needs to see are visible to it... The Keel like the ARCH has a permissions set for it's handlers that govern what they each are allowed to do. We do not rely on the llm to follow the handler rules, the Keel governs what they are allowed to do. In settings in Keel the user can change these, and later in the command center the user can change these if the user is using the command center.
→ R2.21 R2.23 R2.23 R4.32 R5.13 R5.14 R5.20 R5.21 R5.22 R5.23

L186 ## Arch, Keel and Helm

L187 Arch is a stand-alone web application. It has its own handlers.
→ R1.18

L188 Keel is a stand-alone web application. It has its own handlers in it, and it also has a copy of the Arch handlers.
→ R1.17 R2.26

L189 Helm is not built yet. It is a user interface control panel where a user can watch the process unfold across all the systems that are running.
→ R1.18

L190 Arch, Keel and Helm can each run completely on their own, or plugged into one or more of the other apps in the system. Plugging them in or not is a user setting.
→ R1.19

L191 Arch and Keel are designed to be plugged into each other and run as an agentic build system, and to plug into Helm.
→ R1.20

L192 A user can design their Arch stack and then build it with their own system, or by hand if they want.
→ R1.21

L193 A user can build their own spec stack and use Keel to run the agentic build.
→ R1.21

L194 A user can run Helm to watch their IDEs or headless workers that are not part of Arch or Keel at all.
→ R1.21

L195 Keel and Arch can be plugged together and used without Helm.
→ R1.22

L196 Helm can be plugged into Arch, into Keel or into both, and watch or oversee the whole process from the Helm.
→ R1.22

L197 Arch needs its git setup and Keel needs its git setup. When they are plugged together the setup has to work as one. When they are separated each has to work for the application it was designed for.
→ R2.27 R3.85

L198 ## The manifold

L199 Plugging the apps together might take a manifold setup, like the one we did in Nexus.
→ R2.25

L200 I think the manifold lives in the server of each app, (which is not part of the keel build spec) The web agent will build the server out, but keel will need it's part of the manifold to plug in.... this is not in a separate application. If it were a separate application, none of the apps could run alone.
→ R2.25 R3.69 R3.70

L201 The manifold is the one list of the seams where the apps plug into each other. For each seam it says whether the app uses its own, or uses the one in the app it is plugged into.
→ R3.71

L202 The manifold authorizes nothing. The app that owns a thing governs it.
→ R3.72

L203 The seams are the sign-in, the stack, the git, the handlers, the build and the watch.
→ R3.73

L204 The sign-in seam: each app alone has its own sign-in. Plugged together, one sign-in works across them, with one tree of the user and the user's children.
→ R3.74

L205 The stack seam: Keel alone builds from a spec stack the user brings, that is loaded into the Arch spec reader, (that is available inside the keel) this way the processes of keel can work against the users documents directly without the processes having to conform to a complete different structure. The Arch spec reader is built already and just needs a copy inside of keel that will be turned on when the keel is stand alone, Arch takes it's place when it's plugged it (again kinda like how we did the rbac system in Nexus, use out rbac or not , but here we are saying use are Arch editor or load your docs into our Arch reader... you will have to add the git tree section that is now part of the arch release 30+++   and the verdicts and provenance go to a log file (or user specified) Plugged into Arch, the stack is the Arch stack, and the verdicts and provenance are written in Arch.
→ R2.19 R3.75 R3.76 R3.77 R3.78

L206 The git seam: each app alone has its own git connection. Plugged together it is one connection, and the user connects once. (I don't know what makes the most since here for "plugged in" is it a plug in, ssh, webhook, api, mcp, html data system like we have in Nexus, manifold ??? I want the best way to do this that works correctly every time on any machines that we might encounter, mac,windows, debian, arch linux, need advisement on this. 
→ R3.79 R3.80

L207 The handlers seam: each app keeps its own handlers, plugged in or not.
→ R3.81

L208 The build seam: the workers, the nudges, the flags and the turn check lists belong to Keel.
→ R3.82

L209 The watch seam: Helm reads what is happening now from each app it is plugged into.
→ R3.83

L210 The seams are built the same way in all three apps, so that Helm needs nothing new from Arch or Keel when it is plugged in.
→ R3.84

L211 ## Who governs

L212 The Arch stack governs the Arch stack parts. There are parts of the Keel that need governance, and the Keel governs those.
→ R5.4

L213 A permission sits in one of five places: the Keel, the Arch, the git, the outside things and the machine.
→ R5.24

L214 The Keel place is spin up, spin down, who is alive, the nudges, the flags, starting and stopping the build, and the turn check list. Keel holds that door: it checks the sign-in and its level on every call.
→ R5.25

L215 The Arch place is the lines, the hydration, the expected outputs, the verdicts and the provenance. Arch holds that door, by user name and password.
→ R5.26

L216 The git place is the commit, the push, the pin and the roll back. The push and the pin are doors of Keel, and the level decides who goes through.
→ R5.27

L217 The outside things are the live host, and later a db, a CRM and so on. Keel hands the creds of an outside thing only to a level that is allowed to use it.
→ R5.28

L218 The machine place is the files and the commands on the computer. The Keel's credential system should cover this: Keel writes each headless its own permission settings at spin up, as a setting the user can adjust, turn on, or off.
→ R2.29 R5.29

L219 ## The Keel login

L220 The login in Keel is very similar to the login that is in Arch already.
→ R2.21

L221 An account is a person. Under the account are its children: the agents, each with a user name and a password the user sets, and people who have their own account.
→ R5.15

L222 Each sign-in has a level, as in Arch. The level says what that sign-in is allowed to do.
→ R2.22 R5.16

L223 Keel starts with these levels: owner, arch, orch, builder, audit, judge and observer.
→ R2.22

L224 Each worker signs in to Keel with its own user name and password. The workers do not share one key.
→ R5.17

L225 Keel checks the sign-in on every call and enforces the level there.
→ R5.18

L226 When Keel and Arch are plugged together, a worker signs in to both with the same user name and password.
→ R5.19

L227 ## The creds

L228 Best case, when the orch gets the creds for a build, it writes the creds into the handler for each agent, such that when the agent is spun up and given its handler it has its creds.
→ R2.28 R4.33

L229 That save is specific to that build. It is not in the global file.
→ R5.30

L230 The user can cancel those creds from settings at any time. A cancel works on the worker's next call.
→ R5.31

L231 If someone builds something and then later builds it again, the user can use different creds, and the orch just overwrites them.
→ R4.34

L232 The orch is likely not to forget the creds, but it might give the wrong agent the wrong creds.
→ R5.32

L233 Keel catches the wrong creds: when a worker spun up as one role signs in with creds of another level, Keel refuses it and tells the orch.
→ R5.33

L234 The copy of a handler that holds creds stays on the machine. It never goes into the git. The handlers in the repo hold no creds.
→ R5.30

L235 ## The settings for permissions

L236 The permissions can be changed and added to in settings, so that a user can set up different agentic flows if they want to.
→ R5.21

L237 This is a settings feature in the login, very similar to the login that is in Arch already.
→ R5.21

L238 A user can give different permissions, maybe to the computer, a db, a CRM and so on, for different types of builds.
→ R5.34

L239 The roles are a list. The orch, the builder, the audit, the judge and the observer are the start. A user adds a role, a custom agent, and names its handler.
→ R6.18

L240 The things a role can be allowed to use are a list. Keel, Arch, the git and the live host are the start. A user adds a thing, such as the computer, a db or a CRM, and its creds.
→ R6.19

L241 A permission is one role and one thing: allowed or not, and for some things read or write.
→ R5.35

L242 A flow is a saved set of permissions. My typical stack is the first one. A user can keep several, one for each type of build.
→ R6.20

L243 A change to a permission works on the worker's next call.
→ R5.36

L244 ## What the orch is allowed to do

L245 The orch can spin up agents and hand them their handler and their hydration.
→ R5.37

L246 The orch can spin down agents that hung or did not die for whatever reason.
→ R5.37

L247 The orch can see which workers are alive.
→ R5.37

L248 The orch can nudge and flag all workers.
→ R5.38

L249 The orch can stop the build.
→ R5.38

L250 The orch reads the spec blocks, sections, lines, hydration, verdicts, notes, provenance and context, and copies them to hydrate the builder agent.
→ R5.39

L251 The orch never sees an expected output, because the orch hydrates the builder and what the orch sees can reach the builder.
→ R5.40

L252 The orch writes nothing in Arch.
→ R5.40

L253 The orch can write any logs that a build requires it to write, and its hand-off.
→ R5.41

L254 The orch can read the git and move the pin back. It does not commit work and it does not push.
→ R5.42

L255 The orch has permission to the user names and passwords of the agents of that build.
→ R2.28 R5.43

L256 The orch ticks its own tasks on the turn check list.
→ R5.44

L257 ## What the builder is allowed to do

L258 The builder writes the files of the build and uses the tools it needs to build.
→ R5.45

L259 The builder commits. It does not push and it does not move the pin.
→ R3.30

L260 The builder sets up and runs the CI and CD, and sets up the atomic pins.
→ R5.46

L261 The builder reads what it is handed and looks things up through its pins only.
→ R5.47

L262 The builder reads provenance. It never sees an expected output.
→ R5.47

L263 The builder pins its work to the lines it built.
→ R5.48

L264 The builder can nudge the audit and the orch, and flag.
→ R5.49

L265 The builder cannot spin up or spin down anyone.
→ R5.49

L266 The builder has no creds to an outside thing, unless the build needs one, such as a db for a db build.
→ R5.50

L267 The builder ticks its own tasks on the turn check list.
→ R5.44

L268 ## What the audit is allowed to do

L269 The audit reads the commit and runs the Prettier, lint and type checks on it, not the tests.
→ R7.1

L270 The audit pushes the work. It is the only role that pushes work.
→ R5.51

L271 The audit does not commit work, does not move the pin and changes no file of the build.
→ R5.51

L272 The audit reads the lines, the expected outputs, the verdicts and the history.
→ R5.52

L273 The audit adds provenance on any line. It gives no verdict and changes no line.
→ R5.52

L274 The audit can nudge the builder, the judge and the orch, and flag.
→ R5.53

L275 The audit ticks its own tasks on the turn check list.
→ R5.44

L276 ## What the judge is allowed to do

L277 The judge can see the expected outputs.
→ R5.54

L278 The judge can test live. It has the creds to the live host.
→ R5.54

L279 The judge reads that the git accepted the push, and reads the CI and CD reports. It flags or fails them.
→ R5.55

L280 The judge can push the pins in the git, and roll back.
→ R5.56

L281 The judge writes its judgement in Arch, or in a log file in standalone mode.
→ R5.57

L282 The judge writes provenance in Arch on the line or lines that need it, or in a log file in a standalone build.
→ R5.57

L283 The judge changes no file of the build.
→ R5.58

L284 The judge can nudge the audit and the orch, and flag.
→ R5.58

L285 The judge ticks its own tasks on the turn check list.
→ R5.44

L286 ## What the observer is allowed to do

L287 The observer can see which agents are alive, where they are working and what they are working on.
→ R5.59

L288 The observer reads every nudge and every flag that passes, so that it can catch the one that was not sent.
→ R5.60

L289 The observer reads every turn check list and every tick.
→ R5.60

L290 The observer can nudge the judge, the builder or the audit if it sees a problem that needs to be corrected in the process of that turn: an agent skipped a tick on the check list, did something that was not asked for, or clicked a tick that was not completely finished.
→ R5.61

L291 The observer can nudge the orch.
→ R5.61

L292 The observer can spin up an orch only, and only when no orch is alive.
→ R5.62

L293 The observer cannot spin down anyone unless all orchs are dead.
→ R5.62

L294 The observer cannot write to Arch. It reads only, and it never sees an expected output.
→ R5.63

L295 The observer can read all of the git. It can commit and push only the check list.
→ R5.64

L296 The observer changes no file of the build.
→ R5.64

L297 ## What the Arch agent and the user are allowed to do

L298 When a user goes full agentic, the Arch agent holds its Arch level and writes the lines in Arch.
→ R5.65

L299 In Keel the Arch agent can edit the turn check list, nudge and flag. It touches nothing in the git and nothing on the machine.
→ R5.66

L300 The user can do everything in Keel: sign in, make the sign-ins, set every permission, edit the turn check list, and start and stop the build.
→ R5.67

L301 A person under the user gets what the user gives.
→ R5.68

L302 The test order, "git runs it", who makes the tests and "default is on" are in the lines as chat words, pinned to L260 and L218.

L303 ## Turning on and off, and the manifold

L304 Arch, Keel and Helm are web apps, so maybe we do not have to unplug them from each other: we just turn them off, or turn functions of them off. That might be easier as a whole.
→ R3.86

L305 I like the idea of just turning something off and on, versus trying to plug in.
→ R3.87

L306 Keel is stand-alone, and the only way a user gets it is paying for it.
→ R1.23

L307 A user with Keel alone still needs expected outputs, verdicts, provenance and pinning. That is tricky, because the Arch reader is not an editor.
→ R3.88

L308 Maybe that user gets a very light version of Arch that allows adding expected outputs, verdicts and provenance, and pinning, but not all the other stuff: Arch with a lot of the functions of Arch just not there.
→ R3.89

L309 For the spec stack a user brings to Keel alone, I think the markdown download does it.
→ R3.90

L310 I do not know on the expected output for a build alone: maybe it runs without one.
→ R3.91

L311 I still think a manifold, because Helm is coming.
→ R3.92

L312 The manifold will help when we build new things that plug in to the system, like a persistent memory, state, and so on.
→ R3.92

L313 I think a Cortex-like system (maybe Net), a persistent memory system, can be plugged in.
→ R3.93

L314 ## The git

L315 We never keep a copy of a user's git or GitHub on the server: some people have git trees that are hundreds of terabytes.
→ R3.94

L316 I see us just storing the tree, not the files: just pointers to those files. We do not need the files themselves; they live on GitHub, GitLab, or the git on the local machine.
→ R3.95

L317 Click the file and the file opens on the local machine, or a GitHub window pops up.
→ R3.96

L318 The beta users do not get an SSH to my hub or to my droplet directly, and they need access to their git on their machine, or their GitHub.
→ R3.97

L319 I see the git on the personal machine as a user name and password with permission: the git calls the Arch, or the Keel when it is built, or the Helm if Helm needs git (it probably does), by way of the user name and password system we already have.
→ R3.98

L320 That way the droplet is protected by the permission and the user name and password system.
→ R3.98

L321 I believe the API has to be called from the local machine; once the connection is established, the app should be able to carry a pointer to the file.
→ R3.99

L322 For GitHub I think the SSH works, but everyone else just has you sign in to GitHub with your creds and verify that the app has permission to your GitHub.
→ R3.100

L323 Sending the tree after each commit is my choice for now.
→ R3.101

L324 The always connected application for the local git needs to be built too, with a download button for it on the git card.
→ R3.102

L325 ## The tests

L326 Git runs the CI and CD: the git runners are built when the CI and CD are made. Git tests the code, the lint, the strict TypeScript, Prettier and so on.
→ R5.46 R7.7

L327 The reason git is the choice is that it takes faking the tests out of the hands of the agents.
→ R7.8

L328 The CI tests are made and put in git, and then the builder makes all the code, in that order, such that the builder is not making the test to pass its code.
→ R7.9

L329 Once the test is made, the builder cannot change it without permission from the owner.
→ R7.10

L330 For now the builder makes all the tests first, before it builds any code; then it builds the code and commits it. It can use its own tests to check its own code before it commits it.
→ R7.15

L331 Sometimes I use a test building agent for this in harder builds. This build is not that hard, so we let the builder do it.
→ R7.16

L332 For my builds I do not like tests that take a year to finish, so often we write more tests for each block, such that the block has its own test, and only run the global end to end at the end of the sections, so that we do not have to wait on the end to end every turn.
→ R7.11

L333 This is the order: the git tests for each turn, additive, then the git tests for that section. The end to end is the section tests.
→ R7.12

L334 The section tests are designed to test that the section works correct to the form, fit and function of that section. Say the section is a middleware router: when the section is complete, the test for that section is that the router does everything it is supposed to do.
→ R7.13

L335 The section test is only run once the turn tests turn green.
→ R7.13

L336 From then on we do not run the turn tests in that section, only the section test, unless the section test turns red; then we run the turn tests to see which turn or turns are broken and need to be fixed.
→ R7.14

L337 ## The permission settings of a headless

L338 What the permission settings of a headless hold comes from the permissions in this prose. The default is on, and the user can switch or adjust.
→ R5.29

L339 ## Pins to the file tree in the architecture phase

L340 Arch can pin the stack to GitHub.
→ R3.103

L341 If we make a file tree in the architecture phase, we can pin the files to the spec, the outline and the blueprint if we want.
→ R3.104

L342 Think of a touch file tree: just blank files. We can build the tree and pin to it in the architecture phase.
→ R3.105

L343 If we are adding a new feature or an update to a repo, we can pin the specs to the current build state.
→ R3.106

L344 The planned file tree is saved with the stack.
→ R3.107

L345 A spec line never passes when it is pinned only to a blank file or a stub. I am not sure how that would ever happen, but no.
→ R7.17

L346 ## What we catch with git

L347 The things we want to catch every time with git are orphans (not wired), stubs, faked, wrong code (outside spec), invented (beyond spec) and placeholders.
→ R7.18

L348 There is more than this on different builds, such as scope drift.
→ R7.19

L349 We aim to catch these with the Arch, Keel and git processes. That is one of the purposes of the entire system.
→ R7.20

L350 Role: Builder
→ R6.21

L351 Model: Opus 5.5
→ R6.21

L352 Why: It burns the most tokens (L122) and
→ R6.21

L353 writes the tests first, so it needs
→ R6.21

L354 strong coding at half the Fable price.
→ R6.21

L355 ────────────────────────────────────────

L356 Role: Judge
→ R6.22

L357 Model: Fable 5.2
→ R6.22

L358 Why: It is the gate: a wrong pass is the
→ R6.22

L359 most expensive mistake in the build, and
→ R6.22

L360 it burns less than the builder.
→ R6.22

L361 ────────────────────────────────────────

L362 Role: Observer
→ R6.23

L363 Model: Opus 5.5
→ R6.23

L364 Why: It lives longest (about 100,000
→ R6.23

L365 tokens, L116) and has to catch cheating,
→ R6.23

L366 so it needs judgement, but the burn
→ R6.23

L367 rules out Fable.
→ R6.23

L368 ────────────────────────────────────────

L369 Role: Orch
→ R6.24

L370 Model: Sonnet 5.5
→ R6.24

L371 Why: Its paths are simple (your
→ R6.24

L372 "stationary" words), though it still
→ R6.24

L373 decides the block and the hydration.
→ R6.24

L374 Move it to Opus if builders start
→ R6.24

L375 failing on thin hydration.
→ R6.24

L376 ────────────────────────────────────────

L377 Role: Audit
→ R6.25

L378 Model: Sonnet 5.5
→ R6.25

L379 Why: Prettier, lint, types, push, and
→ R6.25

L380 watching the judge finish: mostly
→ R6.25

L381 mechanical.
→ R6.25

L382 since the build is build live... as the parts of the build are live. audit, judge, observer, builder, orch... that are put into the build process of the system and used to build the rest of the system ... this is the first live deployed friction test... it actually finishing the build of itself... the ide's will stick around to help if needed.
→ R8.18 R8.19

L383 ## Plugged in, and turning things off and on

L384 Before I said stand alone, yes. But for the web app it just makes sense to me that we plug the new apps in and then just disable things.
→ R3.108

L385 We leave them all plugged in and just turn things off, like most of Arch and Helm, such that a user can turn pieces of Arch and Helm on and off.
→ R3.109

L386 For the beta it is all just selectable. Later it will be behind a pay wall.
→ R3.110

L387 ## The git, plugged in

L388 We can use the app that Arch already has.
→ R3.111

L389 A user could choose not to use git. But if they do, we do not have to remake the git system we already have working.
→ R3.112

L390 The tree in Keel should be automatic, just like Arch.
→ R3.113

L391 Git via the constant connection (the phone-like application), or hosted git through the SSH, automatically updates the tree.
→ R3.114

L392 I would think the tree in Keel would look just like the one in Arch.
→ R3.115

L393 The download button is in Arch right now. That is the job of the web app, page, site and server agent.
→ R3.116

L394 ## The tests in git, on and off

L395 Tests in git is a spec file line, not a program file.
→ R7.21

L396 It should be in the guide list and the cut list, as something different builders should try.
→ R7.22

L397 As a program path that is available to turn on and off, I agree: in the Keel spec that is fine. But it needs an on off switch in settings.
→ R7.23

L398 The orch has to come to me, via the IDE or the Helm, to tell me that a test is made wrong: they cannot fix it without a user okay.
→ R7.24

L399 ## The turn check list

L400 The turn check list was my ask. It is one of the things the observer and the Helm watch.
→ R8.20

L401 ## Govern or permit

L402 Whether the doors hold when a user turns the machine settings off is personal preference.
→ R5.69

L403 I always run with bypass permissions on. I would rather govern than permit. Other users might be different.
→ R5.70

L404 ## Who kills a headless

L405 I do not think git ever kills a headless.
→ R5.71

L406 The orch starts a headless and can kill a headless. The observer can kill a headless. The headless can kill themselves.
→ R5.72

L407 I think it is a moot point: I think claude -p dies on output.
→ R5.73

L408 lines that are judged by the same live act, or need the same yes from you, are one block. this is part of orchs job.
→ R3.117

L409 Orch is expected to make common sense decisions to keep the build moving.
→ R3.118

L410 orch and audits job is to see if the pins answer the questions before the build is stopped and the owner or arch is asked..
→ R3.119

L411 for the rest of this build arc is owner.. able to answer for the owner in his absence.
→ R3.120

L412 Only a few things stop the build:

L413 money or token budgets

L414 passwords or keys

L415 finished

L416 which project to run

L417 everything else should be answered by arch, orch, or judge.... the owner should not have to see the build stopped because the bot doesn't want to make a choice. My the choice in the scope of the spec, log the providence and keep the build going.... Use common sense, understand what it is we are trying to build, build it..... follow the spec... if it's wrong it's because the arch handler made it wrong, make him fix it and move on!!!! If you need two use them both, but orch would have to clear them and spend them back up.... this build should have taking a few hours ,, we are almost done with the 2nd day.... get you shit together.

L418 The last gate of Keel: the standing proposal is the default Arch stack, Hello World.

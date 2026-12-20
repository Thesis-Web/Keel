# Keel · Prose

L1 # L1 Keel

L2 ## L2 What Keel is

L3 L3 Keel is a build stack, and it could be a separate product. It has the handlers, the two orchs and the observer.

L4 L4 Keel is basically the hydration and the blink from the Cortex system, done all by LLM handlers. It is the idea and the concept of them, not the actual code that makes Cortex.

L5 L5 Its name is written Keel, K-E-E-L. All caps is fine.

L6 L6 Its description is: the build stack that steadies the ship for the build.

L7 L7 Keel is a build stack: it handles the build and it orchestrates the build.

L8 L8 The build stack is where all the handlers are, the GitHub apps if you want to use a GitHub app, and all of the things that allow you to build agentically.

L9 ## L9 Who it is for

L10 L10 The build stack is for the agentic workers. It is the stack that allows them to work together on the project.

L11 L11 It allows them to be headless workers, and it allows them to be context irrelevant: their context can be wiped over and over and they just keep on building.

L12 L12 Keel is not generally operated by humans. Keel is generally operated by agentic workers.

L13 L13 My typical stack for Keel is a builder, or sometimes two, an audit, a judge, an observer and two orchestrators. I call the orchestrators orchs, spelled o-r-c-h-s.

L14 L14 These are the base handlers that we put there. The user can add agents: custom agents with their own roles and their own handlers. That is why I say "etc." in the list of roles.

L15 L15 The user can adjust the process in the build stack so that it is customized to them or to that build. It can be a 15 agent build, a 50 agent build or a 100 agent build.

L16 L16 Many different handlers can be built. The ones I am laying out are the ones I typically use.

L17 L17 We are building a framework and a structure so that people who do not know how to do this have somewhere to go to build agentic workers and learn how. We will probably have learning on how to build them, and we might end up with a library of workers that a user can add.

L18 L18 We do not supply the models. The user pays for the models. We are just the structure and the processes.

L19 ## L19 Keel, Arch and the Bridge

L20 L20 The Arch stack is a component, Keel is a component and the command center is a component. Each one can do its own job on its own. Together the three basically make the Cortex.

L21 L21 It is an LLM cortex, 100% driven by LLMs. That is not how we designed Cortex to be built. It will work, but it will not do the same thing deterministically, so more LLMs have to be involved, and every LLM is a risk for drift, invention and hallucination.

L22 L22 When LLMs do everything, we do not need as many deterministic runtimes, packages and components, because the LLMs can be the orchestrator, the compilers and the builders.

L23 L23 The command center is what we build next. In this environment we call the command terminal the Bridge.

L24 L24 The Bridge is the screen the user watches. It watches all of it: the user sees the token counts, what is going on in the build stack and what is going on in the Arch stack.

L25 L25 From the Bridge the user can click a button to go to the build stack, which they should not really need if everything is going well, and click a button to go to the Arch stack, which they will probably do more often.

L26 L26 I generally operate from the token page, and I can look at the Arch page just as easily. I do not look at the build stack much. There is not much to look at there.

L27 L27 The build stack can stand alone: somebody can use it with their own architecture documents.

L28 L28 If you are not using the Arch stack, you upload your own architecture documents to an Arch reader. The Arch reader can be part of the build, so that the build stack can stand alone.

L29 L29 Generally Keel just connects to the Arch stack, and the builders, the judges and everybody else go straight to the Arch stack as it sits and build off it as it is designed to be built off.

L30 L30 The build stack does not really hold persistent state. The persistent state is held in the architecture documents.

L31 L31 Between the Arch stack and the git is the provenance and the persistent memory for the models.

L32 L32 You could have a different Keel, or a different Keel setup, for a different build type, because you might have different handlers and different workers for a website, software, tooling or a movie editor.

L33 ## L33 Where it runs

L34 L34 The build stack lives in the ExNulla system. It is a web app on the server that serves the ExNulla site, which is the droplet, at least for now.

L35 L35 Right now it is developmental tooling, to see if anybody wants to use it. If a lot of people use it, it might become a Kubernetes stack or something like it.

L36 L36 Its page is in the ExNulla environment. It has the same feel as ExNulla and the same feel as Arch, with the shortcuts visible.

L37 L37 There will be some code: some runtime code, an array, some HTML, because it is a web app. But the majority of the build stack is LLMs and handlers, so it is not a lot of code.

L38 L38 It is a very simple build: a bunch of LLM handlers, and basically a router and an orchestrator. The LLMs do 95% of the work, and it is all in their handlers.

L39 L39 The model lives on the user's machine and reaches the web app through an API. I think the model builds whatever it builds on the user's machine. I have never done it this way. We might need an MCP adapter, or something like it, to let it link to a browser.

L40 ## L40 Starting a build

L41 L41 The builder builds off the engineering spec. That is the builder's file.

L42 L42 The spec stack that starts the build is the live spec stack, up in its environment. It is not loose documents.

L43 L43 The user says go: the user spins up the first orchestrator and says go.

L44 L44 That is part of the command center. But since the build stack stands alone, there is a button on the build stack that the user pushes to spin up the first orchestrator.

L45 L45 Keel only runs when it is started.

L46 L46 It is a fair thing to have that a user could start it and have it wait for the Arch stack to be ratified, and then it takes off. That is not how I do it: I oversee my architecture by hand, because the better the architecture is, the better the build goes.

L47 L47 When the user starts the build, the user hands the sign-ins to the orchestrator, and the orchestrator puts them in its handler. We normally do not put passwords in durable memory.

L48 L48 Each role signs in to Arch: the builder, the judge, the audit and whoever else. If I add agents, I sign them in to Arch.

L49 ## L49 The two orchs

L50 L50 There are always two orchs alive, because we always need somebody alive to keep the build going. With one orch, if the orch and the observer died at the same time, nobody would be alive to start anybody.

L51 L51 The first thing the first orchestrator does when a build starts is start the second orchestrator. The second one hydrates on its handler and then sits idle.

L52 L52 The first orchestrator starts the build and does its job. When it dies, the second orchestrator is promoted, and the first thing it does is spin up another orchestrator, which sits and waits.

L53 L53 The orchestrator's job is just to orchestrate the runs: to make sure every new headless has the handler it is supposed to have, and whatever little hydration it needs to understand what it is supposed to do. The handler should handle most of that.

L54 L54 The orchestrator is the one that tells the workers what they are supposed to be doing. It designs the run.

L55 L55 The live orch spins up the next builder before it dies, because it is carrying the string along. The new orch is then the one that spins up the judge and the audit, and the next orch, and so on. It is a loop.

L56 L56 If for one reason or another all the orchs are dead, it falls back on the observer to keep the build going: the observer spins up an orch and hydrates it enough to know what block it is on, and that orch handles the next block.

L57 L57 In theory the orchestrator and the observer are stationary.

L58 ## L58 The turn

L59 L59 The orchestrator hydrates the builder, and the builder goes off and does the builder's thing. Then the orchestrator hydrates the judge and the audit.

L60 L60 The builder is hydrated on the block it is on, and that is simply a line number: go to Arch and hydrate on the spec line number that is the block for this turn.

L61 L61 The hydration blocks are in the spec already.

L62 L62 The builder hydrates, builds its block and commits it to git. Then it dies.

L63 L63 As soon as it is committed, the audit audits that commit, before it is pushed. If the audit passes it, it is pushed to git, and the audit dies.

L64 L64 What the audit looks for at this point is whether the commit is set up to pass the git: does it have Prettier, does it have lint, does it have whatever it needs to pass the git.

L65 L65 The audit keeps everything in line from the run's side: it makes sure the judge did its thing, and it makes sure the proposed code will be accepted by the git.

L66 L66 Then the judge judges it against the expected output, and the judge judges it live. That is why it is pushed to git: so that the judge can run it live.

L67 L67 The judge has an expected output, or more than one if it is judging a block of more than one line.

L68 L68 If it does what it is supposed to do and passes the expected output, the judge writes the verdict, the Arch stack is indexed, and the build goes to the next block.

L69 L69 If yes, the pin is pushed in the Arch and in the git, if that has not been done already, and the orch hands off to the other orch.

L70 L70 There is no handoff between the workers. Each one does its job and dies. Those that can write provenance write provenance, and they write context if there needs to be.

L71 L71 Nothing is on timers. There can be flags, and there can be nudges, where each one nudges the next. We are not going to sit and wait on timers for hours. All of this happens fast, as fast as LLMs go.

L72 L72 The observer catches it if somebody does not nudge somebody, and jumps in and nudges him: it is your turn.

L73 L73 A headless worker gets only one turn. As soon as it is done, it dies. While it is alive it can be idle, but it can never take another hydration.

L74 L74 A worker can talk out. We generally do not want the workers talking back and forth with each other directly.

L75 ## L75 The order of the judge and the audit

L76 L76 We have tried it both ways, with the judge before the audit and with the judge after the audit. When the judge goes before the audit, the judge always forgets to test it live.

L77 L77 Generally we use atomic pins in the git: we push it live, and we roll it back if it fails.

L78 L78 Either way is fine. It does not have to be the audit, then the push, then the judge, as long as the judge really judges it live.

L79 L79 On my builds it is commit and push on every block. Some people might not want that: maybe a builder may only commit and somebody else has to push. That is part of the Arch stack and how the spec is written.

L80 ## L80 The block and the section

L81 L81 A block is whatever has to be built so that the judge has something to judge.

L82 L82 A block is normally just one line. Sometimes one line cannot be built by itself and six or ten lines have to be built together, and sometimes a whole section. That is why we call it a block.

L83 L83 We like to keep it line by line if we can.

L84 L84 It is the orchestrator's job to decide how much is a block, and what the builder has to be hydrated on so that it can complete a build to an expected output that can pass.

L85 L85 A section is normally a full section of the spec, like S1, S2 or S3. A lot of the time that is a component, a middleware, a front end or a piece of the back end. A section can be whatever the spec says.

L86 L86 Easy turns are fast and hard turns are slow. A big block of ten or fifteen lines built together is a lot slower than one easy line.

L87 ## L87 The builder

L88 L88 The builder builds the spec.

L89 L89 The builder is permitted to go through the pins to look things up, but only through the pins. It is never allowed to read the entire documents, and never the entire spec document. It reads what it is handed, and it uses its pins to look at what it needs.

L90 L90 The builder is allowed to use whatever it has to out in the world, tools and so on, to build the thing. It is not allowed to go rummaging around in all the files or in the git.

L91 L91 If the builder does not have enough hydration to build the block, we will know, and we adjust the spec so that it does. Sometimes adjusting is just the judge giving a verdict that says it was built wrong, and why, in the provenance. The audit can also give provenance that says what was done wrong and why.

L92 L92 When a builder did not build the block correctly, that builder dies, and a new builder is spun up and handed the same block again, with the provenance and the verdicts, so that it knows what went wrong and what not to do.

L93 L93 If it fails three, four or five times, there is just more provenance and more verdicts to help the next builder build it correctly. Four or five passes are not unheard of, when a builder tries to cheat or work around something, or is blocked by a guard rail. It has to be hydrated differently or try something different.

L94 L94 The builders can normally write a gap and contra-diff log in the build stack, and it is committed to git.

L95 L95 A build log is fine. It is held in the build stack and committed to git.

L96 L96 The audit, the architect and the judge can write provenance and context into the Arch stack.

L97 L97 There may be an architect live in the build stack, who can work in the Arch stack as the build goes.

L98 ## L98 The audit and the judge

L99 L99 When the audit finds something, it writes provenance. Sometimes it can nudge the judge, but not very often.

L100 L100 An audit nudges a judge when the observer has nudged the audit about something that is the judge's job. The audit nudges the judge before the audit dies: the observer said this, it is your job, did you do it?

L101 L101 The judge does not need to talk back to the audit. It takes it in and does what it is supposed to do, or writes in the provenance that it was done or did not need to be done.

L102 L102 The observer is the one that normally talks to the others.

L103 L103 The audit's job ends at the git, and at writing provenance if it needs to. The judge's job ends at the verdict, and at provenance if it needs to.

L104 ## L104 The verdict and the pin

L105 L105 Where the current state and the proposed one differ, which one wins is the judge's decision: which is progression and which is regression.

L106 L106 The judge's verdict can be: regression, which is bad; progression, which is still not complete but better than what we have; correct; superseded, which is correct but has things added that were not scoped, so it is still wrong; or plain wrong, completely out of scope.

L107 L107 My builds use atomic pins: a pushed build that failed live testing has its pin moved back, and the block is run again.

L108 L108 The orchestrator moves the pin back, because the orchestrator sees that the verdict was a fail, or was progress but not a full pass.

L109 ## L109 The observer

L110 L110 The observer is the watcher. It watches over the entirety of the build.

L111 L111 It is called the observer, but it is more like a watchdog. It watches the processes and says something when it sees something wrong that something else did not catch: a workaround, a skipped spec line, a passed turn that was wrong, anything that is cheated, not wired or not observed live. It says: judge, audit, you have a problem here, you need to check it out.

L112 L112 It also catches a judge that passed something that should not have been passed, and an audit that did not catch something, so that the git failed and it was still pushed and nobody said anything.

L113 L113 An observer observes and then takes action if something is wrong. The observer gets written wrong when it is written as just an observer, whose whole job is to look.

L114 L114 The observer has to be quick: it has to say it before they die, because the workers, the judges and the orchestrators all die.

L115 L115 The observer is the only one that stays alive for more than one turn, so it holds the largest scope of the build. It is the only one that sees more than one slice of the project.

L116 L116 We try to run an observer to about 100,000 tokens.

L117 L117 My builds are generally in sections. If a section is small and the observer does not burn 100,000 tokens, that observer is there for the whole section.

L118 L118 The orchestrator does not hydrate an observer on every turn. It hydrates an observer only when the observer handed off to it.

L119 L119 When the observer hits 100,000 tokens it hands off to the idle orch, while that orch is idle. Then the observer dies, and the orch spins up a new observer and hydrates it with the handoff and the observer's handler.

L120 L120 An observer never dies in one turn: once an observer is spun up, it never dies before the builder, the audit, the orchestrator and the judge of that turn. Sometimes that requires the observer to stay alive a little longer than 100,000 tokens.

L121 L121 In a very simple build there might be only one observer. In a very complicated build there might be 500 observers through the course of the build.

L122 L122 Builders normally burn the most tokens, followed closely by the judge and the observer. Observers burn a lot in a 10 or 15 agent build, because they have so much to look at.

L123 L123 When something goes wrong, such as a death that was not planned, the observer sees it and notifies the orchestrator, and the orchestrator spins up whoever died. We do not see this very often.

L124 L124 What we see more often is a builder or another worker that stays alive too long: it does not die after its turn, or it does not do what it is supposed to do, and it spins out and eats tokens. The observer tells the orchestrator that this worker is off the ranch and has to be killed.

L125 L125 In that case we might lose whatever is in that turn, because we cannot trust anything in a turn when a worker goes rogue.

L126 L126 The observer might also catch a builder going to a drive it is not supposed to go to, or trying to source data in a database.

L127 L127 The observer makes sure the workers are doing what they are supposed to be doing.

L128 L128 The pre-written observer handler will be correct, because of the spec stack we are creating. If somebody changes it, that is their problem.

L129 ## L129 The person

L130 L130 The person acts only at the start, or when the observer or the orchestrator goes to the person and says there is a problem: we cannot pass this segment.

L131 L131 From the Bridge I can see that somebody is over budget, or that something is wrong in the build.

L132 L132 How free a headless is to run commands is per the user. Mine run with dangerously bypass permissions on, or Codex YOLO, because I handle most of my governance through the stack.

L133 L133 The tighter a user runs them, the more the user has to be involved: the user has to have an IDE watching, to answer their questions.

L134 L134 What each role may touch on the machine, what must be kept apart and what may leave the machine are all in the Arch stack. The Arch stack governs. If it is not in there, it should be.

L135 L135 The builders commit, push and roll back on the user's GitHub, git or GitLab. The link is set up by the user.

L136 L136 A user sets up the creds. I use an SSH alias. GitHub and GitLab can also be reached through their APIs, and git is on the local machine.

L137 L137 The judge tests live. We normally have a sandbox for that in the build stack, so that the judge does not have to be wild on the machine. That sandbox would probably live in the web app.

L138 ## L138 What is left behind

L139 L139 What a turn leaves behind and what a finished build leaves behind are whatever the blueprint and the spec say. The names of the files, what touches what and what is wired to what are all named in the blueprint and the spec.

L140 L140 Where the built code lands is named in the blueprint and the spec. In my builds it lands in my git repo.

L141 L141 I would keep the outcome of a turn in git. You commit and you push, and the outcome of the turn is sitting there in git, and you go to git to bring it back for the judge. Maybe there is a better way. Otherwise you end up with stray orphan files everywhere, and the build loses its tree and its process.

L142 ## L142 When it stops

L143 L143 If the model's usage limit is hit in the middle of a turn, the build freezes. When one model is used for everything, everybody dies. Arch does not lose it and git does not lose it, so the build is not lost. We wait for the limit to come back.

L144 L144 If Arch cannot be reached, we cannot build in this system, unless we have a copy of the Arch stack's files and an Arch reader to load them into.

L145 L145 If the build stack and Arch are both web apps on the same server, then when Arch is down the build stack is probably down too.

L146 L146 A build can be stopped, but it is hard to stop in the middle of a turn. If you stop a builder in the middle of a turn, what it was working on is most of the time no good: you eat that, or you wait until the builder or the judge is done.

L147 L147 The best time to stop a build is right after the orchestrator has spun up the other orchestrator, when nobody is alive except the two orchestrators and the observer and they are all idle.

L148 L148 In an emergency you stop it in the middle, and you lose whatever you were in the middle of.

L149 L149 There can be a stop button on the Bridge, and a button on the build stack itself, for when you build from the build stack without the Bridge or Arch hooked up.

L150 ## L150 Building Keel

L151 L151 We build Keel first. Then we build the Bridge or Pulse.

L152 L152 We are not building Keel just to run Pulse or the Bridge.

L153 L153 The earlier line about my hand-done audit handlers being done with Pulse is wrong: I was talking about something else.

L154 L154 There is no trial stack. We run a build and see what happens, and we deal with the friction and fix it.

L155 L155 Keel is not tried with a fake headless. Faking live is a workaround. It is built live.

L156 L156 Keel has a git. It goes live with atomic pins, and it is pinned back atomically if it is bad.

L157 L157 The atomic pin is what we use in the ExNulla site. I want to say it is a SHA-256 pin. Look at the git of the ExNulla site to explain it. We may have used it in the Thesis web or Thesis coin site too.

L158 L158 Keel does not use the Nexus orch. The Nexus orch was a lexicon, database-driven, deterministic runtime engine, with verbs. It should work, but the LLMs could not build it very well. It is complicated, and it would make this build a lot harder than it needs to be. We can always add it later if we want to.

L159 L159 Done looks like a build stack that can build a spec file and get an output that is correct and finished.

L160 L160 We build the first version and go from there.

L161 ## L161 What a worker must never do

L162 L162 A worker cannot build off spec, and it cannot go rogue.

L163 L163 A worker cannot do somebody else's job. A worker cannot live forever. Workers have to work their blinks and do everything the way it is supposed to be done.

L164 ## L164 Words

L165 L165 A turn for a builder is a hydration and an output.

L166 L166 A turn for an observer is a section or 100,000 tokens.

L167 L167 A turn for an orchestrator is hydrating the workers and seeing them through until that turn is done: the builder did his job, the audit did his job and the judge did his job.

L168 L168 Orch means orchestrator.

L169 L169 A worker and a headless are the same thing: an LLM that is there to be controlled by a handler.

L170 L170 A handler is a document that runs the LLM. It handles the LLM. Some people call it a wrapper. An agentic handler is the same thing as a handler.

L171 L171 Hydrate is what happens when you start your turn. It is how a worker gets on scope.

L172 L172 The hydration block is in the spec stack.

L173 L173 A blink is one full turn. A full blink and a blink are the same thing: you open the turn, you hydrate, you do your work, you finish your turn and you die.

L174 L174 Promoted means you were sitting idle, waiting for your turn, a twin of somebody who was already doing your exact job, and right before they die they promote you.

L175 L175 A handoff is what one LLM hands off to another LLM.

L176 L176 In the Arch stack, prose is law. The outline is law under the prose. The blueprint is law under the outline. The engineering spec, which I often call the spec, is the builders' build sheet: it is what they build off.

L177 L177 Every section and every line is pinned together, so that a worker can go from one document to another without having to read all of the documents.

L178 L178 The outcome is what we are trying to build: it is derived from the prose, the outline, the blueprint and the engineering spec. It is the product the work is supposed to build.

L179 L179 State is where we stand right now: not where we were five minutes ago, and not where we will be in ten minutes.

L180 L180 Provenance is history. It is memory. It is what we use to hydrate the LLMs, so that they know they have done this before and that what they did was wrong, or sometimes right.

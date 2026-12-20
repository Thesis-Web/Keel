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

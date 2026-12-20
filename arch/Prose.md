# Keel · Prose

L1 # KEEL · PROSE · 2026-12-19 23:33 CST

L2 **From:** Arch seat 1, at the owner's word: "hand the prose to arch seat 2 .. add in what you think I missed".

L3 **Status:** prose only. Nothing is ratified, nothing is built, nothing is in Arch.

L4 **What KEEL is:** the owner's idea for a separate product, the "build stack". It holds the handlers (builder, audit, judge, watchdog/"observer"), the two orchs, and the observer.

L5 **Order of authority:** §1 and §2 are OWNER WORDS, copied by script from the session record with typos and all; they are the law. §3 to §6 are BOT WORDS from seat 1.

L6 The verbatim files are also in Downloads: KEEL-OWNER-WORDS-PART1-2026-12-19.md and KEEL-OWNER-WORDS-PART2-2026-12-19.md.

L7 ## 1. OWNER WORDS, part 1 (~22:40, verbatim)

L8 --- we need to start to talk about handlers for audit, judge, builder, etc for the ARCH... such that when my hand done audit handlers gets done with pulse we can send the first build out.... I am thinking that a "build stack" named KEEL could be a separate product .... and it would have the handlers, the 2 orchs and observer. (two here you will find out in a second) ... The idea is that there is always 2 claude -p alive inside the build stack and orch is the handler that spins up the correct headless judge,builder, audit, etc.... why two... one is hydrated waiting, the other is doing it's job. spinning up a headless, handing it it's handler, and pointing it to it's hydration block for the stack.... the other is waiting a turn for it's turn to do the same thing... in a turn an orch will hydrate a builder, then an judge, audit, and oberserver ... when the observer is spun up, the live orch dies and the other is promotoed, a new orch spins up and highdrates, everyone else dies, and the promoted orch starts the next turn based on the outcome of the last.... the question is do we need a spec stack for this... or just build it? it's basically hydration and blink just all llm handlers... arch handles state and providense for the built the llms just do the cognition... thoughts....
→ R1.1 R1.1 R1.1 R1.2 R1.3 R1.4 R2.2 R2.2 R2.2 R2.3 R2.5 R2.6 R2.7 R2.9 R2.9 R2.9 R2.9 R2.10 R3.5 R3.5 R3.6 R3.7 R3.7 R3.7 R3.9 R4.4 R4.5 R5.1 R6.1 R6.1 R6.2 R6.3 R8.1

L9 ## 2. OWNER WORDS, part 2 (~23:30, verbatim; it ends mid-sentence as sent)

L10 since arch is loaded up with pulse right now... how about you build the outline and blueprint offline and we can load it in after the pulse audit is done... part of the build stack is as for the nexus orch.. yeah it has it, but it's the one part that just never worked that great, you will fight with that more than the whole rest of the build... budget.. you are mis reading.... each claude -p is it's own instance, not tied to ide... we used sys to do it before. or maybe daemons... basically we are spinning of workers... maybe claude -p is the wrong tool, but what we want is a one turn workers, the ends and doesn't accumlate tokens as a group, as an ide worker does... but if I remember correctly we had to use daemons in order to get them to be able to use tooling to build with, but still be headless.... they will not be doing a full blink... they will build and committ to get , audit will audit before the push just to make sure it will pass the git, and the judge will judge after the push... live does it do it's expected output, is it wired and working live? if yes push the pin in the arch and handoff to the other orch, write it's verdict and providense if an and die, the next orch spins up the next orch first, then spins up the next builder and hand him the next block, spins up the next judge etc audit, and so on... the only thing that has a weird schedule is the oberser and it watches for a full section or 100k tokens and it only dies while both orchs are alive and hands off to the idle orch who spins up another observer as soon as the other dies and hands the handoff back.. not the observer you always get wrong.. it's called observer but it's more like a watch dog. it watches the processses  and says something when it sees something wrong that something didn't catch. a work around, a passed turn that was wrong, anything that is cheated, not wired, not observed live, it's like hey judge and audit you have a problem here I think... then they check it out... the keel has a direct link to gh,, not my gh but to the users git hub or git or git lab.... so that a user can setup their creds and the builders can get there to commit push, roll back files. etc.. my build use atomic pins so a push build that fail live testing can just move the pin back and re run the block again the other thing the keel has is the abilty to build more handlers for larger agentic processes or so a user can add agentic handerlers they want to have ... these are not the builder just builds agents on whim but if the uses wants his builder to build an agentic he can use his worker to build it or can make a arch stack to build the agentic worker... ... you should have most of the prose now hand the prose to arch seat 2 .. add in what you think I missed so that it can
→ R2.1 R2.1 R2.1 R2.1 R2.1 R2.1 R2.4 R2.5 R2.6 R2.7 R2.7 R2.8 R2.8 R2.10 R2.11 R3.1 R3.1 R3.2 R3.2 R3.2 R3.3 R3.3 R3.3 R3.3 R3.4 R3.8 R3.10 R3.10 R3.11 R3.12 R3.13 R3.13 R3.14 R3.15 R3.16 R3.17 R3.18 R3.18 R3.19 R3.20 R3.21 R3.22 R3.23 R3.24 R3.25 R3.26 R4.1 R4.1 R4.1 R4.1 R4.2 R4.3 R4.5 R4.6 R4.6 R4.7 R4.7 R5.2 R5.2 R5.2 R5.3 R5.3 R5.4 R6.4 R6.4 R6.5 R6.6 R6.7 R6.8 R7.1 R7.2 R7.2 R7.2 R7.3 R7.4 R7.4 R7.4 R8.2 R8.2 R8.3 R8.4

L11 ## 3. What seat 1 got wrong in its first reply (BOT WORDS; so the next seat does not repeat it)

L12 - **Budget.** Seat 1 read KEEL as sessions left running that pile up tokens, and asked for caps and an off switch on that basis. Owner, part 2: "you are mis reading.... each claude -p is it's own instance, not tied to ide". The workers are one-turn and end; they do not pile up tokens as a group the way an IDE session does.

L13 - **Observer.** Seat 1 read the observer as the step that ends a turn. Owner, part 2: "not the observer you always get wrong.. it's called observer but it's more like a watch dog." It has its own schedule (§4, step 7).

L14 - Seat 1 also proposed a supervisor written in code and session tricks (`--resume`, `--fork-session`). Those are not his words. Leave them out unless the outline lists them as a gap.

L15 ## 4. Seat 1's reading of the turn (BOT WORDS: a reading of §1 and §2, which win wherever this differs)

L16 1. Two orchs: one live, one hydrated and idle.

L17 2. The live orch spins up a **builder**, hands it its handler and its hydration block for the stack, and gives it the next block. The builder builds and commits to git.

L18 3. **Audit** checks the commit before the push, "just to make sure it will pass the git".

L19 4. The push goes to the user's own GitHub, git or GitLab, with creds the user set up.

L20 5. **Judge**, after the push and live: does it give its expected output, and is it wired and working live?

L21 6. If yes: the pin in Arch is pushed, the verdict and provenance are written, the turn is handed to the other orch, and the live orch dies. If no: the atomic pin is moved back and the block is run again.

L22    - **OPEN:** part 2 does not say who pushes the pin and writes the verdict, the judge or the orch. Ask him.

L23 7. **Watchdog** (named "observer"):

L24    - It lives across turns, "for a full section or 100k tokens".

L25    - It watches the processes and speaks up about what nothing else caught: a workaround, a passed turn that was wrong, anything cheated, not wired, or not seen working live. It speaks to the judge and the audit ("you have a problem here I think"), and they check.

L26    - It dies only while both orchs are alive. It hands its handoff to the idle orch, which spins up the next watchdog as soon as the old one is gone and gives it that handoff.

L27 8. The promoted orch first spins up the next standby orch, then the next builder with the next block, then the judge, the audit, and so on.

L28 9. **Handlers can grow.** KEEL can build more handlers for larger agentic processes, and a user can add his own. The builder never builds agents on a whim. A user who wants an agentic worker has his worker build it, or makes an Arch stack to build it.

L29 10. **Division of work:** Arch keeps state and provenance; the LLMs only do the thinking.

L30 ## 5. What seat 1 thinks he missed (BOT WORDS)

L31 Each gap needs his ruling, or a common-sense answer that is labelled as one.

L32 1. **When a step says no.**

L33    - If audit says no before the push: does the same builder fix it, or a new builder? How many tries before KEEL stops and calls the user?

L34    - If the judge says no live, the pin goes back and the block runs again. How many reruns before a human is called?

L35 2. **Data does not roll back with the pin.** Moving a pin back restores the code, not data or schema changes the build made.

L36    - This was seen today: Arch's data on the hub lives inside the build folder, so rolling back to 27 means copying the data first (ARCH-SEAT-1-HANDOFF-2026-12-19-G §3).

L37    - The spec must say what a pin covers and what happens to data.

L38 3. **What "live" means for a user's project.** The judge needs to know from the user:

L39    - where live is, and how a push reaches it (their deploy);

L40    - how to tell the deploy has landed before judging;

L41    - the user's rules on restarts. His own rule is no server restart without his yes.

L42 4. **A worker that hangs or crashes.** Who notices a worker that never ends, or an orch that dies mid-turn? Is that the watchdog's job, the idle orch's, or something else? Each worker probably needs a time limit.

L43 5. **Both orchs gone at once** (a reboot or power cut). KEEL should resume from Arch's record. The record then has to say the last finished step of the last turn, so KEEL carries on instead of rebuilding.

L44 6. **When the watchdog disagrees.**

L45    - If the judge and audit check its flag, call it fine, and it still disagrees, who breaks the tie? The user?

L46    - Does a raised flag pause the line, or does building go on while they check?

L47    - Does "a full section or 100k tokens" mean whichever comes first? Are the 100k its own tokens, or the tokens of the work it watched?

L48 7. **Creds and whose AI account.**

L49    - The user's git token should be scoped to the one repo. It should never appear in a hydration block, a prompt, a turn record or a log. Workers should reach it through git's credential helper. Audit and judge need read-only access.

L50    - As a product, every user's workers run on some AI account. The spec should say whose. Seat 1 has not checked the AI provider's terms for headless workers inside a product; that needs checking before KEEL is sold.

L51 8. **What a "block" is.** Is it one ratified Arch line, or a section?

L52    - The pin in Arch should carry the commit that built the block and the judge's live evidence. That is the provenance.

L53    - The hydration block for each role should be made from Arch (the ratified stack plus the last turn's record), never written by hand each turn.

L54 9. **Handler versions.**

L55    - Every handler should be pinned with a version, and the provenance should record which version did each turn.

L56    - May a user-added handler replace one of the core roles (orch, builder, audit, judge, watchdog), or only add new ones?

L57 10. **One KEEL per repo and branch at a time.** Two KEELs pushing to the same branch would collide. Which branch does the builder commit to?

L58 11. **The worker tool.** His words: "maybe claude -p is the wrong tool ... we had to use daemons in order to get them to be able to use tooling to build with, but still be headless".

L59     - Seat 1 checked on 12-19 that the installed `claude` has headless permission flags (`--permission-mode`, `--allowedTools`, `--disallowedTools`). It has not tested whether a headless worker can build with them.

L60     - At 23:32 a quick search of the systemd units on the hub, hp and hp2 found no unit that starts `claude -p`. Where the earlier daemon setup lived is unknown.

L61 12. **The Nexus orch.** His words: "it's the one part that just never worked that great, you will fight with that more than the whole rest of the build".

L62     - The outline should record why it failed, so KEEL's orch does not repeat it. Never reuse it as it is.

L63 13. **Getting started.** The first KEEL cannot build itself, so version 0 is built by hand. Seat 1 suggested that KEEL's own stack be its first job, before Pulse; that suggestion is not his words.

L64 14. **Where KEEL runs, and how it talks to Arch.**

L65     - Does it run on the hub, hp, hp2 or the droplet, and on what for a paying user?

L66     - Arch has a read tool today (`arch-read.mjs`). Pushing a pin and writing a verdict needs a write path.

L67     - Build 28's accounts already let a parent account make agent (LLM) logins. Each KEEL role could be one agent login under the user's account, so Arch shows which role wrote what.

L68 15. **The name.** KEEL gets no hostname or subdomain without his words.

L69 ## 6. For seat 2: the job

L70 - He asked seat 1 to "hand the prose to arch seat 2 .. add in what you think I missed so that it can". The message ends there. Seat 1 reads the rest, from the same message, as: write KEEL's **outline and blueprint offline**, as files, "and we can load it in after the pulse audit is done". If that reading is wrong, his word decides.

L71 - **Do not load anything into Arch** until the Pulse audit is done and he says so. Nothing in his words says to stop the Pulse audit for this.

L72 - Label every line OWNER WORDS (quoted, with where it came from) or BOT WORDS. §1 and §2 are the law. §3 to §5 are seat 1's and carry no weight of their own.

L73 - Put the files in Downloads under new names. Never overwrite a file there.

L74 # L1 Keel
→ R1.1

L75 ## L2 What Keel is

L76 L3 Keel is a build stack, and it could be a separate product.
→ R1.1 R1.3

L77 L4 Keel has the handlers, the two orchs and the observer.
→ R1.1 R2.10

L78 L5 The handlers are for the audit, the judge, the builder and the rest, for Arch.
→ R1.1 R2.2 R6.1

L79 L6 When my hand-done audit handlers are done with Pulse, we can send the first build out.
→ R1.4

L80 L7 Keel is basically hydration and blink, just all LLM handlers.
→ R2.2 R8.1

L81 L8 Arch handles state and provenance for the build. The LLMs just do the cognition.
→ R1.2 R5.1

L82 ## L9 The workers

L83 L10 Each claude -p is its own instance, not tied to an IDE.
→ R2.1 R3.3

L84 L11 Basically we are spinning off workers. What we want is one-turn workers: a worker ends, and it does not accumulate tokens as a group, as an IDE worker does.
→ R2.1 R3.1 R8.2

L85 L12 Maybe claude -p is the wrong tool. We used sys to do it before, or maybe daemons. If I remember correctly, we had to use daemons to get the workers to be able to use tooling to build with but still be headless.
→ R2.1 R3.2 R3.3

L86 L13 The workers will not be doing a full blink.
→ R3.4

L87 ## L14 The two orchs

L88 L15 There are always two claude -p alive inside the build stack.
→ R2.9 R3.6

L89 L16 The orch is the handler that spins up the correct headless judge, builder, audit and the rest.
→ R2.2 R2.5 R2.6 R2.7 R3.5 R6.1

L90 L17 Why two: one is doing its job, and the other is hydrated, waiting a turn for its turn to do the same thing.
→ R2.9 R3.7

L91 L18 The orch's job is spinning up a headless, handing it its handler, and pointing it to its hydration block for the stack.
→ R2.3 R3.5 R6.2

L92 L19 The next orch spins up the next orch first. Then it spins up the next builder and hands him the next block, then spins up the next judge, the audit, and so on.
→ R3.8 R3.10 R4.5

L93 L20 The promoted orch starts the next turn based on the outcome of the last.
→ R3.9 R4.5 R6.3

L94 ## L21 The turn

L95 L22 The builder builds and commits to git.
→ R2.5 R3.10 R4.1

L96 L23 The audit audits before the push, just to make sure it will pass the git.
→ R2.6 R3.12 R4.1 R7.1

L97 L24 The judge judges after the push, live: does it do its expected output, is it wired and working live?
→ R2.7 R3.13 R4.1 R5.2 R7.2

L98 L25 If yes: push the pin in the Arch and hand off to the other orch, write its verdict and provenance if any, and die.
→ R2.8 R3.14 R4.2 R5.2 R6.4 R6.5 R7.2

L99 L26 My builds use atomic pins, so a pushed build that fails live testing can just move the pin back and run the block again.
→ R2.8 R3.15 R4.3 R6.4 R7.3

L100 L27 At the end of a turn the live orch dies and the other is promoted, a new orch spins up and hydrates, and everyone else dies.
→ R4.4

L101 ## L28 The observer

L102 L29 It is called the observer, but it is more like a watchdog.
→ R2.10

L103 L30 It watches the processes and says something when it sees something wrong that something didn't catch: a workaround, a passed turn that was wrong, anything that is cheated, not wired, or not observed live.
→ R3.16 R3.17 R7.4

L104 L31 It tells the judge and the audit that they have a problem here, it thinks. Then they check it out.
→ R3.18 R4.7 R7.4

L105 L32 The only thing that has a weird schedule is the observer: it watches for a full section or 100k tokens.
→ R3.19 R4.6 R6.8

L106 L33 The observer only dies while both orchs are alive. It hands off to the idle orch, who spins up another observer as soon as the other dies and hands the handoff back.
→ R3.20 R3.21 R4.6 R6.6

L107 ## L34 The user's git

L108 L35 Keel has a direct link to git: not my GitHub, but the user's GitHub, git or GitLab.
→ R2.4 R3.22 R5.3

L109 L36 A user can set up their creds so that the builders can get there to commit, push, roll back files and so on.
→ R3.11 R3.23 R5.3 R6.7

L110 ## L37 More handlers

L111 L38 Keel has the ability to build more handlers for larger agentic processes, and a user can add agentic handlers they want to have.
→ R2.11 R3.24 R3.25 R5.4

L112 L39 The builder does not just build agents on a whim. If a user wants his builder to build an agentic worker, he can use his worker to build it, or he can make an Arch stack to build the agentic worker.
→ R3.26 R8.3

L113 ## L40 What exists today

L114 L41 The Nexus has an orch too, and it is the one part that just never worked that great. You will fight with that more than the whole rest of the build.
→ R8.4

L115 Bot words are not trusted word until they are pinned to owners prose.
→ R8.5

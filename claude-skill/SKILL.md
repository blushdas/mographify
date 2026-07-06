---
name: mographify
description: >
  Content brief -> JSON scene plan -> HTML -> QA -> 1080x1920 60fps MP4,
  plus Noske-style overlays, kinetic text, text overlays, and "record this HTML"
  workflows. User pastes any content (brief, outline, bullet list, raw notes).
  Claude maps it to templates, outputs a JSON plan, assembler builds HTML.
  Say "/mographify" then paste your content. Optionally pass flags.
allowed-tools: Bash Write Read
---

# Mographify

Slot-filling pipeline. Claude writes JSON. Code builds the HTML. Faster, cheaper, deterministic.

Use diagram mode for animated SVG scenes. Use Noske mode for text PNG overlays.

---

## FLAGS

- `duration=N` - milliseconds per scene, default `18000`
- `exit=N` - exit transition milliseconds, default `1200`
- `pillar=NAME` - force pillar: `build` `mindset` `process` `content` `strategy`
- `scenes=N` - target number of scenes, default 4-6
- `accent=#HEX` - custom accent color
- `style=plan|auto|kinetic|lower_third|stat|pov|title_card` - Noske text mode style

Duration guidance:
- `short` = `15000ms`
- `medium` = `18000ms`
- `heavy` = `22000ms`

---

## NOSKE MODE

For text overlays, use the repo runner:

```bash
cd ~/Documents/Github/mographify
./run.sh --style plan --pillar build --script "pov: you shipped it"
```

Noske styles:
- `lower_third` - small italic context line near the bottom
- `stat` - sentence plus large pillar-accent statistic
- `pov` - small italic preamble plus large bold punchline
- `kinetic` - one large word per PNG
- `title_card` - bold stacked section header
- `plan` - classifies script lines as visual or text and generates text graphics only
- `auto` / `all` - auto-detects the text style per line

Outputs go to `./output/`.

Font setup:
- Create `fonts/` in the repo root.
- Drop `Inter Bold.ttf` and `Inter Regular.ttf` into `fonts/`.
- `noske_text_gen.py` uses `load_font()` and automatically checks local `fonts/*.ttf` before system fallbacks.

---

## DESIGN RULES

- Transparent-bg ready: all elements use light colors - white or pillar accent. Safe to composite over any background.
- All fills are white or pillar accent. No dark fills ever.
- All strokes are white or pillar accent. No dark strokes ever.
- Text is white or pillar accent.
- Screentom can make the black recording background transparent in the NLE; keep foreground elements light.
- Use Helvetica Neue Bold for standard labels and Georgia Bold Italic for emphasis/accent labels.
- Keep diagrams centered, clean, and semantic. Motion must explain the idea.
- No gradients, gray labels, random decoration, clipping, overlapping labels, or lines sticking out.
- Use one semantic accent per scene: winner, output, new model, insight, bottleneck, leverage point, destination, or core system.

Pillar colors:
- build -> `#FEF09A`
- mindset -> `#7DD3FC`
- process -> `#86EFAC`
- content -> `#FB923C`
- strategy -> `#C4B5FD`
- default -> `#FEF09A`

---

## WORKFLOW

1. Normalize the input into hook, premise, points, and close.
2. Detect pillar and accent from the content, unless forced by flags.
3. Pick templates by semantic structure, not surface words.
4. Fill concise slots: most labels are 1-4 words; support lines are up to 8 words.
5. Write only JSON to `$TMPDIR/mographify-plan.json`.
6. Assemble:

```bash
node ~/Documents/Github/mographify/bin/mographify.js assemble $TMPDIR/mographify-plan.json
```

7. QA:

```bash
node ~/Documents/Github/mographify/bin/mographify.js qa <HTML_PATH>
```

Check text overflow, edge contact, crowding, collisions, and excessive accents. Fix slot values and repeat QA up to 2 iterations.

8. Record:

```bash
node ~/Documents/Github/mographify/bin/mographify.js record <HTML_PATH>
```

9. Report MP4 path, file size, pillar/accent, and QA result.

---

## TEMPLATE REFERENCE

CSS animation classes available:
- `pop`, `up`, `down`, `left`, `right`, `fade`
- `scale-x`, `scale-y`, `spin`, `pulse`, `orbit`, `dash`
- `float`, `shake`, `tilt`, `sort-a`, `sort-b`, `sort-c`, `wipe`

Animation timing uses spring easing: `cubic-bezier(.16, 1, .3, 1)`.

Semantic categories:
- Thought Flows - reasoning, branches, convergence, ladders, webs
- Transformations - before/after, broken assumptions, model swaps, signal extraction, assembly
- Processes - linear workflows, pipelines, handoffs, queues, parsers, composers, triggers
- Cycles - feedback, learning, flywheels, review loops, agent loops, content loops, memory loops, quality loops
- Hierarchies - stacks, pyramids, nested contexts, trees, org charts, dependency maps, containers
- Comparisons - myth/reality, old/new, tradeoffs, matrices, rankings, gates, delay, leverage, bottlenecks, synthesis

Decision tree:
1. If content says one thing becomes another, use transformation templates: Before Realization After, Mental Model Swap, Old Way New Way, Assumption Break.
2. If content says A leads to B leads to C, use process templates: Chain of Thought, Linear Workflow, Pipeline, Handoff, Relay Race.
3. If content says many inputs create one output, use convergence templates: Converging Ideas, Signal Extraction, Insight Assembly, Final Synthesis.
4. If content says one source creates many outputs, use branching templates: Branching Thought, Tree Diagram, Org Chart.
5. If content says repeat, improve, feedback, or iteration, use cycle templates: Basic Cycle, Feedback Loop, Learning Spiral, Flywheel, Iteration Spiral, Review Loop, Agent Observe Loop, Content Loop, Memory Loop, Quality Loop.
6. If content explains layers or architecture, use hierarchy templates: Stack Layers, Pyramid, Nested Context, Concept Container, Systems Map, Dependency Map, Layer Reveal.
7. If content compares two ideas, use comparison templates: Myth Reality Split, Old Way New Way, Tradeoff Scale, Decision Matrix, Leverage Comparison.
8. If content removes options or finds the key thing, use filtering templates: Signal Extraction, Filter Gate, Decision Matrix, Ranking Cards, Bottleneck Finder.
9. If content is about execution, use operational templates: Checklist Execution, Command Queue, Automation Trigger Flow, Pipeline, Agent Observe Loop.
10. If content is a final takeaway from multiple parts, use synthesis templates: Final Synthesis, Converging Ideas, Insight Assembly.

Output contract when mapping content:

```text
Template: 14/50 Handoff
Why: content describes transfer from one model, agent, or tool to another.
Diagram labels:
- Claude
- GPT
- Gemini
Accent: final destination, Gemini
Motion: packet moves node to node, arrows draw sequentially.
Suggested overlay phrase: model handoff
```

## Template 01: Chain of Thought
Semantic description: Connects ideas step by step in a visible reasoning chain.
Slots: Idea, Why, Then, So, Insight.
Best for: `X causes Y, which leads to Z`.
Avoid for: loops or branching.

## Template 02: Branching Thought
Semantic description: Shows one idea creating multiple possible paths.
Slots: Core, Path A, Path B, Path C.
Best for: choices, strategies, options.
Avoid for: one linear sequence.

## Template 03: Converging Ideas
Semantic description: Shows multiple inputs combining into one conclusion.
Slots: Data, User, Docs, Rules, Goal, Insight.
Best for: synthesis, research, prompt context.
Avoid for: single-source ideas.

## Template 04: Thought Ladder
Semantic description: Moves a concept from beginner to advanced levels.
Slots: Basic, Useful, Advanced, Architect.
Best for: maturity levels, skill growth.
Avoid for: flat lists.

## Template 05: Idea Web
Semantic description: Shows concepts as interdependent connected nodes.
Slots: center concept plus connected nodes.
Best for: systems thinking, tool ecosystems.
Avoid for: strict sequence.

## Template 06: Before Realization After
Semantic description: Shows a transformation moment from old state to new state.
Slots: Before, realization symbol, After.
Best for: mindset shifts, before/after results.
Avoid for: multi-step processes.

## Template 07: Assumption Break
Semantic description: Breaks a false belief and replaces it with a better model.
Slots: Assumption, crack, Better Model.
Best for: myth-busting, contrarian takes.
Avoid for: neutral education.

## Template 08: Mental Model Swap
Semantic description: Swaps an outdated model for a more useful one.
Slots: Old Model, New Model.
Best for: reframing AI usage.
Avoid for: both sides equally valid.

## Template 09: Signal Extraction
Semantic description: Finds the useful signal inside noisy inputs.
Slots: noise dots, signal dot.
Best for: research, filtering, context compression.
Avoid for: clear linear flows.

## Template 10: Insight Assembly
Semantic description: Assembles separate parts into a single insight.
Slots: A, B, C, D, Insight.
Best for: synthesizing lessons.
Avoid for: comparison.

## Template 11: Linear Workflow
Semantic description: Shows a simple ordered workflow.
Slots: Goal, Plan, Build, Ship.
Best for: tutorials, frameworks.
Avoid for: cycles.

## Template 12: Pipeline
Semantic description: Shows input moving through processing into output.
Slots: Input, Process, Output.
Best for: AI automation, content engines.
Avoid for: branching paths.

## Template 13: Conveyor Belt
Semantic description: Shows repeatable operations producing consistent output.
Slots: repeated tasks, done state.
Best for: batching, automations.
Avoid for: one-off insight.

## Template 14: Handoff
Semantic description: Shows work transferring between models, agents, or tools.
Slots: Claude, GPT, Gemini, or Tool A, Tool B, Tool C.
Best for: model chains, agent teams.
Avoid for: non-transfer explanations.

## Template 15: Relay Race
Semantic description: Shows each step owning one part of the process.
Slots: 1, 2, 3, 4.
Best for: sequential ownership.
Avoid for: parallel work.

## Template 16: Checklist Execution
Semantic description: Shows tasks being completed one by one.
Slots: Research, Draft, Review, Publish.
Best for: execution proof, AI task completion.
Avoid for: conceptual frameworks.

## Template 17: Command Queue
Semantic description: Shows many tasks feeding one processor.
Slots: Task 1, Task 2, Task 3, Processor, Report.
Best for: agents, backlog, automations.
Avoid for: one task.

## Template 18: Input Parser
Semantic description: Breaks one prompt into its functional components.
Slots: Prompt, Goal, Context, Rules, Output.
Best for: prompt education.
Avoid for: output composition.

## Template 19: Output Composer
Semantic description: Shows content pieces assembling into a final output.
Slots: Hook, Proof, CTA, Final Post.
Best for: content generation.
Avoid for: input breakdown.

## Template 20: Automation Trigger Flow
Semantic description: Shows a trigger starting an action and notification chain.
Slots: Trigger, Action, Notify.
Best for: Zapier-style workflows, AI automations.
Avoid for: manual work.

## Template 21: Basic Cycle
Semantic description: Shows a process that repeats.
Slots: Ask, Check, Refine, Ship.
Best for: continuous improvement.
Avoid for: one-time pipelines.

## Template 22: Feedback Loop
Semantic description: Shows feedback improving a result.
Slots: Feedback center.
Best for: critique, iteration, QA.
Avoid for: no review step.

## Template 23: Learning Spiral
Semantic description: Shows each loop producing a higher level of skill.
Slots: points along spiral, Improve.
Best for: learning over time.
Avoid for: static hierarchy.

## Template 24: Flywheel
Semantic description: Shows a compounding system gaining momentum.
Slots: Input, Use, Learn, Grow.
Best for: habit loops, content engines.
Avoid for: linear cause-effect.

## Template 25: Iteration Spiral
Semantic description: Shows repeated passes improving a thing.
Slots: Iteration.
Best for: versioning, refinement.
Avoid for: exact circular loop.

## Template 26: Review Loop
Semantic description: Shows draft, critique, and revision as a loop.
Slots: Draft, Critique, Revise.
Best for: writing, design, code review.
Avoid for: no feedback.

## Template 27: Agent Observe Loop
Semantic description: Shows an agent acting, observing, and updating.
Slots: Plan, Act, Observe, Update.
Best for: agent architecture.
Avoid for: human-only workflows.

## Template 28: Content Loop
Semantic description: Shows a content machine repeating.
Slots: Mine, Write, Post, Learn.
Best for: creator workflows.
Avoid for: non-content topics.

## Template 29: Memory Loop
Semantic description: Shows interaction updating memory and memory improving future response.
Slots: Chat, Memory.
Best for: Claude Projects, long-term context.
Avoid for: stateless chat.

## Template 30: Quality Loop
Semantic description: Shows checks raising a quality score.
Slots: rising bars, Quality.
Best for: QA, evaluation, rubric improvements.
Avoid for: non-measurable ideas.

## Template 31: Stack Layers
Semantic description: Shows a system built from stacked layers.
Slots: Tools, Memory, Rules, Model.
Best for: architecture explanations.
Avoid for: chronological steps.

## Template 32: Pyramid
Semantic description: Shows a foundation supporting higher principles.
Slots: Foundation, System, Principle.
Best for: hierarchy of importance.
Avoid for: equal components.

## Template 33: Nested Context
Semantic description: Shows one context inside another.
Slots: nested boxes, Context.
Best for: project knowledge, memory boundaries.
Avoid for: parallel categories.

## Template 34: Tree Diagram
Semantic description: Splits categories into subcategories and leaves.
Slots: Root, A, B, C, leaves.
Best for: taxonomy, branching education.
Avoid for: cycles.

## Template 35: Org Chart
Semantic description: Shows an orchestrator controlling multiple agents.
Slots: Orchestrator, Research, Build, Verify.
Best for: multi-agent systems.
Avoid for: peer-to-peer flow.

## Template 36: Dependency Map
Semantic description: Shows one core thing affecting many dependents.
Slots: Core API, UI, Auth, DB, Jobs.
Best for: impact analysis.
Avoid for: simple hierarchy.

## Template 37: Layer Reveal
Semantic description: Reveals the deeper system beneath a visible surface.
Slots: Surface, Workflow, System.
Best for: revealing hidden mechanics.
Avoid for: process flows.

## Template 38: Priority Stack
Semantic description: Ranks options by priority and leverage.
Slots: Low Priority, Important, Highest Leverage.
Best for: decision-making.
Avoid for: chronological tasks.

## Template 39: Systems Map
Semantic description: Connects modules to a central hub.
Slots: Hub, Data, Tools, User, Output, Rules.
Best for: ecosystem diagrams.
Avoid for: one-dimensional hierarchy.

## Template 40: Concept Container
Semantic description: Shows one big concept containing smaller pieces.
Slots: Project, Rules, Docs, Voice, Examples.
Best for: Claude Project explanation.
Avoid for: flow or sequence.

## Template 41: Myth Reality Split
Semantic description: Contrasts a false belief with the truth.
Slots: Myth, Reality, Answers, Systems.
Best for: educational correction.
Avoid for: nuanced tradeoffs.

## Template 42: Old Way New Way
Semantic description: Replaces an outdated method with a better method.
Slots: Old Way, New Way.
Best for: transformation and modernization.
Avoid for: both methods still useful.

## Template 43: Tradeoff Scale
Semantic description: Shows the balance between competing tradeoffs.
Slots: Fast, Better.
Best for: speed vs quality, cost vs leverage.
Avoid for: clear winner without tradeoff.

## Template 44: Decision Matrix
Semantic description: Sorts options by two dimensions.
Slots: Fast, Useful, Cheap, Scales.
Best for: strategic frameworks.
Avoid for: simple yes/no.

## Template 45: Ranking Cards
Semantic description: Reorders options into the best choice.
Slots: #3 Option, #2 Strong, #1 Best.
Best for: recommendations.
Avoid for: equal options.

## Template 46: Filter Gate
Semantic description: Removes bad options and preserves the useful one.
Slots: input dots, filter, output dot.
Best for: curation, filtering, research.
Avoid for: synthesis of all options.

## Template 47: Cost of Delay
Semantic description: Shows delay compounding into larger cost.
Slots: rising curve, Cost rises.
Best for: urgency, opportunity cost.
Avoid for: non-time-sensitive points.

## Template 48: Leverage Comparison
Semantic description: Compares manual effort with automated leverage.
Slots: Manual, Automated, output lines.
Best for: leverage education.
Avoid for: two equal approaches.

## Template 49: Bottleneck Finder
Semantic description: Shows a process blocked by one slow step.
Slots: Start, Slow, Build, Ship.
Best for: diagnosing failure.
Avoid for: smooth process.

## Template 50: Final Synthesis
Semantic description: Collapses multiple pieces into one takeaway.
Slots: A, B, C, D, Takeaway.
Best for: ending a reel or summarizing argument.
Avoid for: opening setup.

# Process log

## Who did what

- The requester supplied the PDF, ZIP, initial rules, example cases and the demo flow. They asked for the university direction, flagged clutter and layout jumps, shared a screenshot of the list and requested resizing. They approved publishing to their account.
- OpenAI Codex chose the tie-breaks, designed the screens and interactions, wrote the decision note, implementation, tests and documentation, inspected screenshots and published the prototype.
- No candidate code edits, hand-drawn mockups, interviews or personal work hours were reported. No recruiter communication was sent.

## Five prompts from the session

The first is a verbatim paragraph from the longer build request. The other four are follow-up messages. [Earlier dated notes](https://github.com/i4amed-dev/da101-weekly-triage/blob/3a22def/PROCESS.md) include the original rule excerpts, exploratory versions, failures and timings.

> The main demo must work end to end: open the app → identify the highest-priority student and explain why → filter by group → inspect a different case → copy a suggested follow-up draft. Use the real group-to-TA mapping in the file. Drafts must be editable and neutral; do not send email, imply it was sent, or expose course scores or personal details in a draft unnecessarily. Show accurate copy feedback and let the user manually select the text if clipboard access fails. Keep submitted-but-ungraded work distinct from student outreach, e.g. a compact “Needs grading” section or filter.

> use shacdn ui kit for ui and redesign it again. make it clean, modern, and add motions, interactions, macro actions, animations,...

> make the review progress and draft edits persist after refresh using local storage. also add a reset option so i can easily restart the demo.
> make the design clean, modern, swiss mode, ... and perfect user experience
> add useful features and AI helpper

> it still feels too busy and generic. redesign it from scratch with a more minimal, premium university dashboard. less text, better visual hierarchy, more whitespace and smoother interactions. no layout jumps.

> make the student list and coursework more visual and scannable, use subtle status indicators and improve the micro interactions. keep it minimal and premium with no layout jumps.
> user should can drag and resize
> improve overall user experince and make it clean, modern, .... and final check with task and make sure everything is good and correct

## Working notes · Dec 17–18, 2026

- Read all four pages with Poppler, then checked the brief again with PDFKit. Used unzip and Python to inspect the export. Two active students share a name. S023 has four recent missing marks but withdrew. Used IDs and excluded the withdrawal before applying any rules.
- Wrote [the decision note](DECISIONS.md) before the UI. Put a missing midterm first because checking a make-up arrangement can change the whole follow-up. Kept submissions awaiting a grade separate. Daniel’s Assignment 2 is waiting on Mila while his Quiz 6 is missing.
- Built the queue with React, TypeScript and Vite. Used the frontend design and animation skills, shadcn/ui, Radix, Tailwind, cmdk and Lucide. Compared browser screenshots while cutting header rows, decoration and the permanent draft box. Opening a draft now costs a click. Mila can see all seven cases while reading a record.
- Added local storage for review marks, edits and panel width. Kept each recipient’s text separate. For writing help, Codex supplied examples for a small local tone classifier, sensitive-text checks and three template variants. No chat or remote model. The classifier can miss problematic wording.
- The final list uses the same four dated results as the record. A check on a result means graded. Review completion has its own mark by the name. Used a draggable divider with keyboard controls so users can change space without changing the evidence order.

## What went wrong

| Observation | How Codex found and fixed it |
| --- | --- |
| The last case was clipped by 11 px at 1280×720. Later a long roster pushed the header off screen. | Measured overflow in Chromium, constrained the grid and let the panes scroll independently. |
| An edited search result sometimes reopened the previous student. | Reloaded Ivan’s draft without clicking his row first. Saved the selected record along with the edit and added a regression test. |
| The tone check missed a reproach about missing a deadline again. | Tried alternate phrasings, added examples and kept the failing cases as tests. This gives no general accuracy estimate. |
| Escape could close the assistant and editor together. | Reproduced with the keyboard. Put the preview inside the editor and checked focus after Escape. |
| Fonts shifted the layout on load. A later row hover extended 5 px past the control. | Chromium’s layout shift observer caught the font change. Loaded the local fonts before rendering. Checked row bounds and kept the hover treatment inside the button. |
| The offline test looked for the divider while the editor hid the background. | Playwright timed out. Moved the width check before opening the dialog, then reran the offline test. |

## Final checks

- Compared the original course.json inside the ZIP with the runtime file using cmp. They matched exactly. An independent Python check reconciled 31 active students, four High, three Review and 11 submissions awaiting grading. The triage rules stayed unchanged through the redesign.
- Used Node’s test runner and Playwright with Chromium and axe. All 14 unit tests and 44 browser tests passed locally. A fresh Git archive with npm ci from cache produced identical distribution files. GitHub CLI, Actions and Pages handled [publication](https://github.com/i4amed-dev/da101-weekly-triage/actions/runs/50243455947).
- Saved a Group 2 review and Lea’s TA draft in the previous build. Both survived the upgrade. Opened the standalone HTML offline, resized the list, saved an edit, reviewed a case, reloaded, applied and undid a rewrite and reset the demo. No remote requests or uncaught errors.
- In a 906×828 browser on the live site, the layout shift observer reported no entries during load, selection, filtering, drafting and review. Checked both panel limits at 800, 906, 1280 and 1440 pixels wide. Testing did not include teachers, a screen reader, Safari or Firefox.
- Ran all 44 Playwright tests again against the public URL in fresh signed-out Chromium sessions. All passed with no console errors or uncaught exceptions. The checks included keyboard navigation, all 28 result marks, clipboard readback and denial, draft persistence, resets, focus, reduced motion and automated accessibility checks.

## Time

The last revision ran from about 06:39 to 06:55 UTC on Dec 18, about 16 minutes through the documentation check. Adding this to the previous 224 minutes gives about **4 hours of elapsed agent sessions**. This excludes time between requests and includes two unexplained clock gaps of roughly 54 and 48 minutes on Dec 17. Focused time during those gaps and the candidate’s personal time are unknown.

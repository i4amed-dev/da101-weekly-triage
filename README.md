# DA101 · Weekly Triage

[Open the prototype](https://i4amed-dev.github.io/da101-weekly-triage/) · [Decision note](DECISIONS.md) · [Process log](PROCESS.md)

Mila Novak has 15 minutes before her next lecture. The workspace opens on the strongest reason to offer help this week. It shows the underlying coursework, lets her narrow the queue to one lab and gives her a message she can edit and copy.

**Wednesday, Oct 28, 2026 at 10:00 course time, week 8 of 14.** The snapshot has 31 active students, four High cases and three Review cases. Six Assignment 2 submissions and five early Assignment 3 submissions await grading. Daniel Okafor appears in both queues for different work.

## Try it in a minute

1. Start with Nour El-Sayed. If returning, choose **Reset demo** and confirm to restart. Select **High priority** beside her name to see why she comes first. Four items are marked missing, including the Oct 21 midterm. Choose **Details** to see the last visit on Oct 9. Check for a make-up arrangement before reaching out. A visit cannot tell you what happened.
2. Choose **Group 2**. Select **Assignment 2** in Lea Horvat’s record. Her midterm was 44%, Assignment 2 is marked missing and Quiz 6 is complete. Close the details with Escape.
3. Choose **Draft message** and switch **Student** to **TA**. Check that the recipient is Selin Aydın. Use **AI assist** to preview a shorter version. Edit the draft for Thursday’s lab and choose **Copy draft**. Nothing is sent. A failed copy selects the text for manual copying.
4. Close the editor and choose **Review & next**. Choose **Show 1 remaining**. Refresh. Milica is still the only student left in Group 2. Open **Drafts** to return to Lea’s note.
5. In **Grading**, find Mateo García López. His Assignment 2 was submitted on Oct 18. Mila owes him feedback.

## Course schedule

Select **DA101 · Week 8** above the student name or **Course schedule** in Quick actions. Use the arrows to browse all 14 weeks. Go back to week 8 to see the Wednesday snapshot, Thursday’s lab with Selin and Sunday’s deadlines for Assignment 3 and Quiz 7. Select a lab session to open the group’s follow-ups.

The [schedule](src/Timetable.tsx) uses the term start, the recurring lab times and the standard deadlines in the export. It assumes each lab meets every week. There is no separate holiday or cancellation calendar. Student records show individual extensions. Browsing another week leaves the review window fixed at Oct 28.

## Comparing students

- Scan the reason below each name. A check on the right means you reviewed that student. G1 and G2 appear only when both groups are in scope. Select a name to see deadlines, scores and submissions awaiting a grade in **Coursework**.
- Partway through a lab, choose **Show remaining** at the bottom of the list to hide completed cases. The button includes the number left. **Show all** restores the full group. Both keep your current student selected when possible.
- In **Coursework**, burgundy marks recent missing work and midterms below the review threshold. **Needs grading** means the work is in and the instructor owes feedback. Select a row to see full titles and exact due times. Use ↑ and ↓ to move through the rows, Enter to inspect one and Escape to return to it.
- Drag the divider to resize the list. Escape cancels a drag. With the divider focused, use ← and → for small changes or hold Shift for larger ones. Double-click or press Enter to restore the default width. A smaller window can temporarily limit the saved width.

## Working through a lab

- **Review & next** marks the current case reviewed and advances to the next unreviewed match, wrapping once. When no other unreviewed case matches, the button changes to **Mark reviewed**. Neither action changes the priority or evidence. Use **Undo** immediately or **Reopen** on any reviewed student. Filter to **Unreviewed** to see the remaining work. Progress covers the selected lab group across all priorities.
- **TA brief** prepares one editable note for a group’s assigned TA. The default group follows the active filter or selected student. Choose High only or High and Review. This covers the entire chosen group, including reviewed cases, regardless of name search. Drafts stay separate by group and priority scope. The template includes names and topics, with no grades, IDs or private reasons. Check the text before copying it.
- **Quick actions** opens with ⌘K or Ctrl+K. Jump to any active student, switch queues, open a brief or review a case. Press **/** outside a text field to search the current queue by name or student ID. Accents are optional. To distinguish both students named Ana Jovanović, search for S001 or S017 in **Roster** or **Quick actions**. Press Enter in search to focus the selected match. **Roster** includes unflagged records.
- In the list use ↑, ↓, Home or End. Tab to **Draft message** and press Enter. Change recipients with ← or → and Tab to edit. Escape leaves the assistant preview or closes the editor. The next Tab reaches **Review & next**. Keyboard navigation and the reduced-motion setting skip transitions.
- Copying a draft never marks a case reviewed or sends a message.

## Saving, resuming and restarting

The app saves progress in this browser’s local storage. The [storage module](src/storage.ts) keeps the list width, review marks, edits, queue, group, priority filter, record and recipient under one key for this course snapshot. Student messages, TA notes and group briefs are saved separately as you type, even if you deliberately clear the text. Open **Drafts** to find them. **Reset draft** restores one template. **Undo reset** recovers the previous wording until the next edit, a change of draft, closing the editor or a refresh. A newer edit in a second tab also clears Undo. Search text, open dialogs, clipboard feedback and Undo history are temporary.

Choose **Reset demo** (the circular arrow) in the header or in Quick actions. Check the counts and confirm. This clears the demo’s key, returns to Nour with all groups showing and restores the default panel size and templates. The course export and other storage keys are untouched. Other open tabs receive edits, review marks and resets. Concurrent edits can overwrite one another.

Storage is local to the browser profile and site. It is unencrypted, shared by pages on the same origin and unsuitable for real student information. Stick to fictional details. If the site cannot save, a warning appears and the current tab still works. If the saved record cannot be read, the app waits for a reset before replacing it.

## AI assist

Open **AI assist** beside a student or TA draft. Preview **Concise**, **Supportive** or **Next step**. **Use this draft** replaces the entire draft. Choose **Undo rewrite** to restore the previous text before editing again or closing the editor.

The [draft assistant](src/draftCoach.ts) runs inside the browser. A small nearest-neighbor classifier compares English words and word pairs with hand-written examples of blame, invitations and observations. Separate pattern checks flag some scores, IDs, email addresses and sensitive terms. The three suggestions are templates based on the recipient, course evidence and upcoming deadline. The assistant can miss problematic wording or flag neutral text. Review every suggestion. It makes no network requests, uses no language model service and has no effect on student priority.

## Run locally

Use Node.js 24 and npm. From the repository root, run the following.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The prototype has no backend, account, API keys or remote data dependency. To check the production build, run the following.

```sh
npm test
npm run build
npm run preview
```

For browser tests, stop the preview or leave it running on 127.0.0.1:4173. With the production build present, Playwright can start its own preview.

```sh
npx playwright install chromium
npm run test:browser
DEMO_URL=https://i4amed-dev.github.io/da101-weekly-triage/ npm run test:browser
```

Use the optional `CHROMIUM_PATH` environment variable to point to an existing Chromium executable. The browser suite uses new sessions, checks console errors, verifies clipboard contents and forces a separate rejection to test manual copying. It checks ten desktop sizes and runs axe on all three views and eight dialogs plus the assistant preview. At 655×815, 906×828 and 1280×720 it compares control positions across all seven records, both recipients, three rewrite styles and a 30-line edit. It also checks the seven short reasons, all 28 results in the records, the remaining work filter, both divider limits, canceling a drag and restoring a saved width. Automated scans cover only part of accessibility.

## What “falling behind” means

A place in the queue means there is recent evidence worth checking while Mila can still help. It does not predict failure. The two-week window covers two lab cycles without pulling every September gap back into the conversation.

[src/triage.ts](src/triage.ts) checks grade-bearing work with an effective deadline **from Oct 14 at 10:00 inclusive to Oct 28 at 10:00 exclusive**, in local course time. The four ordinary deadlines in that window are Assignment 2, Quiz 5, the midterm and Quiz 6.

| Priority | Rule |
| --- | --- |
| High | Midterm marked missing, two or more distinct missing items, or a graded midterm below 50% plus at least one missing item |
| Review | One other missing item, or a graded midterm below 50% alone |
| No flag | Neither rule applies. The record stays available in Roster. |

**50% is a triage threshold.** The grading policy sets an overall course pass mark only. Exactly 50% does not trigger a midterm flag. For example, Milica Radovanović is here because of Quiz 5.

Within a tier, order by a missing midterm first, then more missing items, then lower sub-50 midterm percentage (students without a low score come after those with one), then most recent missing deadline, then ascending student ID. The midterm counts once. A missing exam deserves a quick check because it carries 20% of the course and there could be a separate arrangement. Grading has its own order by effective deadline, submission time and ID.

## Reading the export

The app imports [the original course.json](data/course.json) directly. The data is fictional. There are 32 student records, 14 items, 332 attempt rows and 253 weekly activity rows. The module joins by student and item IDs. Two students share the name Ana Jovanović.

| Source case | Decision |
| --- | --- |
| S010 · Nour | A2 and Q5 due Oct 18, M1 due Oct 21, Q6 due Oct 25. All four have explicit missing marks. |
| S015 · Ivan | A2 and Q5 marked missing, M1 graded 45/100. Older Q1 and Q4 gaps stay outside the window. |
| S023 and S028 | Exclude the withdrawal before ranking. Ignore deadlines before enrollment, including Q1, Q2 and A1 for S028. |
| S005 and S013 | Submitted A2s await grading. S013 also has a separate flag for Q6 and a 48% midterm. |
| S025 | Date-only extensions run through 23:59 that day. A2 arrived Oct 21 at 22:14, within the extension through Oct 22. |
| S008 | Excused midterm. Show the Nov 4 make-up date without the private explanation. |
| S017 | Select the highest graded attempt, earlier attempt on a tie. Q5 uses 5/10 from attempt one over 4/10 from attempt two. Individual quiz results stay visible. The lowest-quiz drop belongs to a category calculation, which this view never makes. |
| S006 and S014 | Keep the documented 104/100 on A1 for optional extra analysis (+4). A2’s 47/100 for S014 already includes a 20% late penalty. |
| Future and absent rows | A3 is due Nov 1. Early submissions can await grading. Remaining future work is not yet due. An eligible past item with no row is unknown, never inferred missing. |

An explicit missing mark is evidence about the platform record. It cannot confirm the cause or rule out arrangements outside the export. An excuse overrides a gap, and received work takes precedence over a stale missing attempt. Practice, last visits and partial-week activity have no effect on priority. Course timestamps use a common local calendar. The browser’s clock and time zone cannot move the window.

## Interface

The two-pane layout fits desktop windows at least 620 px wide. In narrow windows the date line shortens and the result column keeps its width. The desktop layout uses React, TypeScript, Vite, Tailwind CSS and local [shadcn/ui components](src/components/ui) with Radix, cmdk and Lucide. Newsreader sets the wordmark, main headings and student name. Geist sets the controls and coursework. Both typefaces ship locally with their [licenses](public/notices.txt). The fictional Kestrel Polytechnic uses an original [shield](src/arms.svg). The date and week reflect the fixed snapshot.

- The left pane groups the seven follow-ups by priority. The lab filter applies to all three queues. Roster uses the same section headings and groups everyone without a flag under **Other students**. A review leaves the student in place until you filter the list. The ring shows progress for the selected group.
- Follow-up and Roster show recent coursework in the same deadline order. Extension, penalty and make-up notes appear below the rows when relevant. Select **Details** for full titles, timestamps and context. The priority button explains why this student was flagged. Student IDs in the roster and quick search distinguish students who share a name.
- **Draft message** opens a separate editor, so comparing records costs no scrolling. It takes an additional click to open a draft. Long edits scroll inside the field. The assistant uses the same space for its preview. The profile, list and main controls stay in place.
- Keyboard navigation and reduced motion skip the fades. Fonts and components load locally. No external UI service runs in the browser.

## Scope and open questions

- The rule can miss steady low performance outside the midterm. It can also surface a single quiz that might eventually be dropped. That is why one missing quiz gets a light review. Compare this list with Mila’s own shortlist before treating the rule as dependable.
- **Course-level lead for a later review.** Of 28 active students with graded Quiz 4 attempts, 21 scored at most 4/10 on their best attempt. Check the questions or teaching material with the TAs before drawing a conclusion. Its Oct 11 deadline is outside this review. A course analytics view would distract from the immediate task.
- This is a desktop prototype for one fixed course. It assumes the DA101 item IDs, minute-precision dates, single midterm, supplied lab schedule and the observed make-up note format. The grading view is a work list. The export contains no assignment files to grade.
- Drafts are local templates in [src/followUp.ts](src/followUp.ts). Edits persist in local storage and stay separate for each student and recipient. The student version omits scores and IDs. The TA version names the student so the TA knows whom to contact. No sending, tracking, automatic interventions, grade forecast, chatbot, mobile design or live LMS integration.
- The browser receives the full synthetic export. Real student data would need access controls and a different delivery model. No teacher usability study has been conducted.

[Triage tests](tests/triage.test.ts) cover the supplied cases and controlled variations of the snapshot. [Draft tests](tests/draftCoach.test.ts) check common wording patterns and every suggested variant for each recipient. [Browser tests](tests/flow.spec.ts) exercise the built app. [The Pages workflow](.github/workflows/pages.yml) installs locked dependencies, runs unit tests, type-checks, builds and publishes the static output on main. Documentation-only commits skip deployment.

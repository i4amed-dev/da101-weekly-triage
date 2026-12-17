# DA101 · Weekly Triage

[Open the prototype](https://i4amed-dev.github.io/da101-weekly-triage/) · [Decision note](DECISIONS.md) · [Process log](PROCESS.md)

Mila Novak has 15 minutes before her next lecture. The workspace opens on the strongest reason to offer help this week. It shows the underlying coursework, lets her narrow the queue to one lab and gives her a message she can edit and copy.

**Wednesday, Oct 28, 2026 at 10:00 course time, week 8 of 14.** The snapshot has 31 active students, four High cases and three Review cases. Six Assignment 2 submissions and five early Assignment 3 submissions await grading. Daniel Okafor appears in both queues for different work.

## Try it in a minute

1. Start with Nour El-Sayed. If returning, choose **Reset demo** and confirm to restart. Select **High** beside her name to see why she comes first. Four items are marked missing, including the Oct 21 midterm. Choose **Details** to see the last visit on Oct 9. Check for a make-up arrangement before reaching out. A visit cannot tell you what happened.
2. Select **Group 2** beside the queue tabs. Lea Horvat has a 44% midterm and a missing Assignment 2. She also completed Quiz 6. Offer to go over the midterm together.
3. Switch **Student** to **TA**. Check that the recipient is Selin Aydın. Use **AI assist** to preview a shorter version. Edit the draft for Thursday’s lab and choose **Copy draft**. Nothing is sent. A failed copy selects the text for manual copying.
4. Choose **Review & next**. Refresh. Group 2 has one review complete. Open **Drafts** to return to Lea’s note.
5. In **Needs grading**, find Mateo García López. His Assignment 2 was submitted on Oct 18. Mila owes him feedback.

## Course schedule

Select **Data Analysis 1** in the header, **Week 8 of 14** beside the date or **Course schedule** in Quick actions. Use the arrows to browse all 14 weeks. Go back to week 8 to see the Wednesday snapshot, Thursday’s lab with Selin and Sunday’s deadlines for Assignment 3 and Quiz 7. Select a lab session to open the group’s follow-ups.

The [schedule](src/Timetable.tsx) uses the term start, the recurring lab times and the standard deadlines in the export. It assumes each lab meets every week. There is no separate holiday or cancellation calendar. Student records show individual extensions. Browsing another week leaves the review window fixed at Oct 28.

## Working through a lab

- **Review & next** marks the current case reviewed and advances to the next unreviewed match, wrapping once. When no other unreviewed case matches, the button changes to **Mark reviewed**. Neither action changes the priority or evidence. Use **Undo** immediately or **Reopen** on any reviewed student. Filter to **Unreviewed** to see the remaining work. Progress covers the selected lab group across all priorities.
- **TA brief** prepares one editable note for a group’s assigned TA. The default group follows the active filter or selected student. Choose High only or High and Review. This covers the entire chosen group, including reviewed cases, regardless of name search. Drafts stay separate by group and priority scope. The template includes names and topics, with no grades, IDs or private reasons. Check the text before copying it.
- **Quick actions** opens with ⌘K or Ctrl+K. Jump to any active student, switch queues, open a brief or review a case. Press **/** outside a text field to search the current queue by name or student ID. Accents are optional. To distinguish both students named Ana Jovanović, search for S001 or S017 in **All students** or **Quick actions**. Press Enter in search to focus the selected match. **All students** includes unflagged records.
- In the list use ↑, ↓, Home or End. Tab to the review button, then the recipient tabs. Change recipients with ← or → and Tab to edit the draft. Escape closes dialogs. Keyboard navigation and the reduced-motion setting skip transitions.
- Copying a draft never marks a case reviewed or sends a message.

## Saving, resuming and restarting

**Saved locally** means the app uses this browser’s local storage. The [storage module](src/storage.ts) keeps review marks, edits, queue, group, priority filter, record and recipient under one key for this course snapshot. Student messages, TA notes and group briefs are saved separately as you type, even if you deliberately clear the text. Open **Drafts** to find them. **Reset draft** restores one template. **Undo reset** recovers the previous wording until the next edit, a change of draft or a refresh. A newer edit in a second tab also clears Undo. Search text, open dialogs, clipboard feedback and Undo history are temporary.

Choose **Reset demo** (the circular arrow on narrow screens) in the header or in Quick actions. Check the counts and confirm. This clears the demo’s key, returns to Nour with all groups showing and restores the templates. The course export and other storage keys are untouched. Other open tabs receive edits, review marks and resets. Concurrent edits can overwrite one another.

Storage is local to the browser profile and site. It is unencrypted, shared by pages on the same origin and unsuitable for real student information. Stick to fictional details. If the site cannot save, a warning appears and the current tab still works. If the saved record cannot be read, the app waits for a reset before replacing it.

## AI assist

Open **AI assist** beside a student or TA draft. Preview **Concise**, **Supportive** or **Next step**. **Use this draft** replaces the entire draft. Choose **Undo rewrite** to restore the previous text before editing again or leaving the record.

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

Use the optional `CHROMIUM_PATH` environment variable to point to an existing Chromium executable. The browser suite uses new sessions, checks console errors, verifies clipboard contents and forces a separate rejection to test manual copying. It checks eight desktop sizes and runs axe on all three views and eight dialogs. Automated scans cover only part of accessibility.

## What “falling behind” means

A place in the queue means there is recent evidence worth checking while Mila can still help. It does not predict failure. The two-week window covers two lab cycles without pulling every September gap back into the conversation.

[src/triage.ts](src/triage.ts) checks grade-bearing work with an effective deadline **from Oct 14 at 10:00 inclusive to Oct 28 at 10:00 exclusive**, in local course time. The four ordinary deadlines in that window are Assignment 2, Quiz 5, the midterm and Quiz 6.

| Priority | Rule |
| --- | --- |
| High | Midterm marked missing, two or more distinct missing items, or a graded midterm below 50% plus at least one missing item |
| Review | One other missing item, or a graded midterm below 50% alone |
| No flag | Neither rule applies. The record stays available in All students. |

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

The desktop layout uses React, TypeScript, Vite, Tailwind CSS and local [shadcn/ui components](src/components/ui) with Radix, cmdk and Lucide. Newsreader sets the wordmark, main headings and student name. Geist sets the controls and coursework. Both typefaces ship locally with their [licenses](public/notices.txt). The [course header](src/CourseHeader.tsx) features an original [shield](src/arms.svg) and [campus engraving](src/college.svg) for the fictional Kestrel Polytechnic. The date and week reflect the fixed snapshot. Lab controls apply to all three queues. The progress indicator below the follow-up list counts reviews in the selected group.

The left pane keeps seven follow-up cases in view at the target desktop sizes. The right pane shows four items in deadline order, with equal space per item. A minus in a circle means the platform marks the item missing. Select **Details** for full titles, timestamps and context. The editor scrolls internally so changing the message length keeps the copy action in place. Initials match the queue and record, with a checkmark for completed reviews. Student IDs in the directory, record and quick search distinguish students who share a name. The generated templates omit those IDs. The priority button opens an explanation using the selected student’s record. Underlines and switches track the active queue, lab and recipient. Short CSS transitions confirm review progress and clipboard changes. There is no external font or component service at runtime.

## Scope and open questions

- The rule can miss steady low performance outside the midterm. It can also surface a single quiz that might eventually be dropped. That is why one missing quiz gets a light review. Compare this list with Mila’s own shortlist before treating the rule as dependable.
- **Course-level lead for a later review.** Of 28 active students with graded Quiz 4 attempts, 21 scored at most 4/10 on their best attempt. Check the questions or teaching material with the TAs before drawing a conclusion. Its Oct 11 deadline is outside this review. A course analytics view would distract from the immediate task.
- This is a desktop prototype for one fixed course. It assumes the DA101 item IDs, minute-precision dates, single midterm, supplied lab schedule and the observed make-up note format. The grading view is a work list. The export contains no assignment files to grade.
- Drafts are local templates in [src/followUp.ts](src/followUp.ts). Edits persist in local storage and stay separate for each student and recipient. The student version omits scores and IDs. The TA version names the student so the TA knows whom to contact. No sending, tracking, automatic interventions, grade forecast, chatbot, mobile design or live LMS integration.
- The browser receives the full synthetic export. Real student data would need access controls and a different delivery model. No teacher usability study has been conducted.

[Triage tests](tests/triage.test.ts) cover the supplied cases and controlled variations of the snapshot. [Draft tests](tests/draftCoach.test.ts) check common wording patterns and every suggested variant for each recipient. [Browser tests](tests/flow.spec.ts) exercise the built app. [The Pages workflow](.github/workflows/pages.yml) installs locked dependencies, runs unit tests, type-checks, builds and publishes the static output on main. Documentation-only commits skip deployment.

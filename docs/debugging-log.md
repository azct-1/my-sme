# Debugging log

Problems found while designing My SME, written the way I work through them: what I saw, why it happened, what fixed it, and how to confirm the fix.

## Design problems caught while planning

These came up while planning the agent with the team's real workflow in mind. Each one would have become a bug or an adoption problem if it had shipped as first drafted.

| # | Symptom (what I saw) | Cause (why) | Fix (what I changed) | Test (how to confirm it) |
|---|---|---|---|---|
| 1 | The first design asked "Was this helpful?" after answers, which would slow people down and push them away from the tool. | Feedback was treated as a step in every conversation instead of something people choose to give. | Removed all feedback prompts. Added an optional **Submit feedback** button that works without asking a question first. | *Planned:* ask 10 questions and confirm no feedback prompt appears; send feedback from the button with no question asked. |
| 2 | The reviewer card had separate "use this draft," "edit" and "write my own" options that did the same job. | The options were designed one at a time and overlapped once they sat side by side. | Collapsed them into a single **Edit** on each card, plus the option to chat with the agent to redraft. | *Planned:* walk through a review using only Edit and chat, and confirm every change a reviewer might want is still possible. |
| 3 | If a reviewer replaced a work instruction by hand in SharePoint, the agent could keep editing its own older copy and overwrite their work. | The update flow assumed the agent was the only thing that ever changed the files. | The agent always opens the **newest version in SharePoint** before drafting, including files a person replaced manually. | *Planned:* replace a file by hand, start an update, and confirm the tracked changes are made on the replaced version. |
| 4 | Answers could quote a draft that was still being reviewed. | The ask side and the review side read from the same files during an update. | The ask side **learns a change only after final review**, right before it's sent for publishing. | *Planned:* start an update, ask a question about the changed step before approval, and confirm the answer still matches the published version. |
| 5 | Running every FAQ change through Track Changes, review and email was heavier than the FAQ needed. | The FAQ was treated like an official work instruction, but it's a living help page that lives only in SharePoint. | FAQ edits are **made and accepted directly** in SharePoint, with no Track Changes or email step. | *Planned:* add an FAQ entry and confirm it's searchable right away, with no email sent. |
| 6 | One person asking the same question over and over could push it into the FAQ. | The first auto-add rule counted how many times a question was asked, not who asked it. | The rule now counts **10 different people** who got the same answer. | *Planned:* have one tester ask a question 10 times and confirm it isn't added, then have 10 different people ask it and confirm it is. |

## Anticipated issues and how I plan to catch them

These haven't happened yet. They're the failures I expect from an agent like this, written up before launch so each one has a fix and a test ready. When one shows up for real, it moves to **Build issues** below with what actually happened.

| # | Symptom to watch for | Likely cause | Planned fix | Test |
|---|---|---|---|---|
| A1 | The agent answers from the old wording right after a work instruction is updated. | Knowledge sources can take time to re-index after a file changes in SharePoint. | After each approved update, confirm the new version is indexed before announcing it, and show the WI's version number in every answer. | Update a WI, ask about the changed step every few minutes, and record how long until the answer matches. |
| A2 | The agent gives a confident answer that isn't in any work instruction. | Generative answers can fill gaps from general knowledge when the docs don't cover a question. | Limit answers to the team's knowledge sources only, require a citation, and reply "I couldn't find that in our WIs" when there's no match. | Ask 10 questions the WIs don't cover and confirm every one gets the "couldn't find it" reply. |
| A3 | The emailed file shows no tracked changes, just the new text. | The edit step replaces the file's content instead of making revisions with Track Changes on, or the file is converted on the way out. | Make every edit as a tracked revision and attach the native Word file, never a PDF. | Approve an update, open the emailed attachment, and confirm each change shows as a redline with the agent as author. |
| A4 | The version number doesn't change, or changes in the wrong place. | Version text isn't written the same way in every WI ("v5.0", "Version 5", "Rev. 5"). | Read the version from one agreed field in each file, and stop to ask a reviewer if it isn't found. | Run updates on WIs using each version style and confirm the number goes up by exactly one. |
| A5 | The same feedback shows up twice in the review queue. | A double-tap on a card button sends the submission twice. | Give each submission an ID and ignore repeats. | Tap Submit feedback twice quickly and confirm only one entry appears. |
| A6 | A question reaches the FAQ before 10 different people have asked it. | People are counted by display name, which can differ for the same person. | Count people by their unique account ID, not their name. | Ask the same question from one account under two display names and confirm it counts once. |
| A7 | Large work instructions time out during an update. | Big Word files can hit size or time limits in the editing step. | Test the largest WI first; for files over the limit, split the update into sections or flag it for a manual edit. | Run an update on the largest WI and confirm it finishes and the redline is complete. |

## Build issues

My SME hasn't been built yet. Real problems from the build will be added here, one row each, once it is.

| # | Symptom (what I saw) | Cause (why) | Fix (what I changed) | Test (how I confirmed it) |
|---|---|---|---|---|

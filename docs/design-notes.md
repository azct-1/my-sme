# Design notes

Each decision below came from how the team actually works. The reasoning matters as much as the feature.

| Decision | Why |
|---|---|
| Build it as an **agent**, not a plain Q&A chatbot | Answering questions only fixes half the problem. The instructions themselves go stale, so the agent also runs the update workflow. |
| **Never prompt askers for feedback**; offer an optional "Submit feedback" button instead | Being asked "was this helpful?" after every question makes people stop using a tool. Feedback stays one click away for anyone who has it. |
| Feedback can be sent **without asking a question first** | People often notice an error while doing the work, not while chatting with the agent. |
| A **reviewer approves every change** before it's saved | Work instructions are the official process. An AI draft is a starting point, never the final word. |
| Edit the Word source file with **Track Changes on** | Reviewers and the publisher need to see exactly what changed, line by line. |
| **Email the tracked-changes file** after final approval | The final publishing site has no direct connection, so a person publishes it. The email hands them everything they need. |
| Save a **clean copy with all changes accepted** | The next update starts from the current official text, not from a file full of old markup. |
| **Bump the version number** on every update | Anyone can tell at a glance whether they're reading the latest instruction. |
| The ask side **learns a change only after final review** | Teammates never get answers from a draft that might still change. |
| Reviewers can **replace a file by hand**, and the agent uses the replaced version | People will always edit outside the tool sometimes. The agent adapts to that instead of overwriting their work. |
| Reviewers can start an update **with no feedback** | Owners often know an instruction needs work before anyone reports it. |
| The **FAQ lives only in SharePoint** and is edited directly | It's a living help page, not an official published document, so the full review-and-email process would be overkill. |
| **Auto-add to the FAQ** when 10 different people get the same answer | Repeated questions are the clearest sign that something belongs in the FAQ. Counting different people (not repeat asks) keeps one person from skewing it. |
| **One team first**, with optional team filters planned | Proving it with one team's instructions keeps the first build small. The filters let other teams join without a rebuild. |

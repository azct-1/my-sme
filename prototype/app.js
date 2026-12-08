// app.js — the clickable My SME prototype.
//
// Nothing here is a working agent. Every answer is scripted from the made-up sample
// documents in samples/, to show the planned experience and the design rules from
// docs/design-notes.md:
//
//   * Answers cite their source (WI number, version, step), and say "I couldn't find that"
//     instead of guessing.
//   * Feedback is optional: a button, never a prompt.
//   * A reviewer approves every change. Edits show as tracked changes. Approval bumps the
//     version, saves a clean copy and emails the tracked file to the publisher.
//   * The ask side learns a change only after final approval.
//   * The FAQ auto-adds a question after 10 DIFFERENT people get the same answer.
//
// Safety: all text goes on the page with textContent, never as HTML.

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

// ---------- the scripted knowledge (from samples/) ----------

const state = { approved: false, newWording: "Request extension", queued: false, askers: new Set(["Sam", "Priya", "Leo", "Ana", "Marcus", "Jen", "Tomas"]), faqAdded: false };

const QUESTIONS = [
  {
    q: "How long can I borrow a laptop without approval?",
    a: () => "Up to 5 business days. That's a Short loan. Anything longer is a Long loan and needs your manager's name in Approved by.",
    source: () => "WI-101 v1.3, step 5",
  },
  {
    q: "How do I extend my loan?",
    a: () => state.approved
      ? `Open the Loaner Requests list, find your loan number, select ${state.newWording} and pick a new return date. Add a one-line Change note, then Save.`
      : "Open the Loaner Requests list, find your loan number, select Extend and pick a new return date. Add a one-line Change note, then Save.",
    source: () => (state.approved ? "WI-102 v1.1, steps 1 to 4" : "WI-102 v1.0, steps 1 to 4"),
  },
  {
    q: "Where do I find my loan number?",
    a: () => "In the confirmation email you got after submitting, and in the Loan # column of the Loaner Requests list.",
    source: () => "FAQ (auto-added)",
  },
  {
    q: "Can I borrow a monitor too?",
    a: () => "I couldn't find that in our work instructions or FAQ, so I won't guess. The help desk can answer it, and you can use Submit feedback if you think a WI should cover it.",
    source: () => null,
  },
];

const FAQ = [
  ["How long can I borrow a laptop without my manager's approval?", "Up to 5 business days. See WI-101, step 5."],
  ["Can I extend a loan that's already overdue?", "Not online. Once it says Overdue, message the help desk instead. See WI-102."],
  ["Where do I find my loan number?", "In the confirmation email, and in the Loan # column of the Loaner Requests list.", true],
  ["Who approves a Long loan?", "Your manager. Put their name in the Approved by field before submitting.", true],
];

// ---------- Ask side ----------

function addMessage(cls, text, source) {
  const li = el("li", `msg ${cls}`);
  li.append(el("p", "", text));
  if (source !== undefined) {
    li.append(el("p", source ? "cite" : "cite none", source ? `Source: ${source}` : "No source found, so no answer given"));
  }
  $("messages").append(li);
  li.scrollIntoView({ block: "nearest" });
}

function ask(item) {
  addMessage("me", item.q);
  addMessage("bot", item.a(), item.source());
}

function setUpAsk() {
  addMessage("bot", "Hi! Ask me how to do something on the help desk team. I answer from our work instructions and FAQ, and I'll tell you where the answer came from.");
  for (const item of QUESTIONS) {
    const chip = el("button", "chip", item.q);
    chip.type = "button";
    chip.addEventListener("click", () => ask(item));
    $("questions").append(chip);
  }
  $("open-feedback").addEventListener("click", () => {
    $("fb-text").value = 'Step 2 is out of date: the button is now called "Request extension", not "Extend".';
    $("feedback").hidden = false;
    $("fb-text").focus();
  });
  $("cancel-feedback").addEventListener("click", () => { $("feedback").hidden = true; });
  $("feedback").addEventListener("submit", (e) => {
    e.preventDefault();
    state.queued = true;
    state.approved = false;
    $("feedback").hidden = true;
    $("queue-count").hidden = false;
    addMessage("bot", `Thanks. Your feedback on ${$("fb-doc").value} went to its owner for review. Answers won't change until they approve it.`);
    const go = el("button", "link", "See it on the Review tab");
    go.type = "button";
    go.addEventListener("click", () => show("p-review"));
    $("messages").lastChild.append(go);
    renderDraft();
  });
}

// ---------- Review side ----------

// One line of the document, built from plain text plus tracked insertions and deletions.
function docLine(parts, cls = "") {
  const p = el("p", cls);
  for (const part of parts) {
    if (typeof part === "string") p.append(document.createTextNode(part));
    else p.append(el(part.del ? "del" : "ins", "", part.del || part.ins));
  }
  return p;
}

function renderDraft() {
  $("review-empty").hidden = state.queued;
  $("draft").hidden = !state.queued;
  if (!state.queued) return;
  $("draft-from").textContent = 'From teammate feedback: "the button is now called Request extension."';
  const doc = $("doc");
  doc.replaceChildren(
    docLine(["Version ", { del: "1.0" }, { ins: "1.1" }], "meta"),
    el("h3", "", "Steps"),
    docLine(["1. Open the Loaner Requests list and search for your loan number."]),
    docLine(["2. To extend the loan, select ", { del: "Extend" }, { ins: state.newWording }, " and pick a new return date."]),
    docLine(["3. In Change note, write one line about why you need it longer."]),
    el("h3", "", "Change history"),
    docLine([{ ins: `1.1 · ${new Date().toISOString().slice(0, 10)} · Step 2 button renamed to "${state.newWording}"` }]),
  );
  $("draft-status").textContent = state.approved ? "Approved" : "Draft for review";
  $("draft-status").classList.toggle("done", state.approved);
  $("draft-actions").hidden = state.approved;
}

function setUpReview() {
  $("edit").addEventListener("click", () => {
    $("edit-text").value = state.newWording;
    $("edit-form").hidden = false;
    $("edit-text").focus();
  });
  $("edit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.newWording = $("edit-text").value.trim() || state.newWording;
    $("edit-form").hidden = true;
    renderDraft();
  });
  $("approve").addEventListener("click", () => {
    state.approved = true;
    $("edit-form").hidden = true;
    $("queue-count").hidden = true;
    renderDraft();
    const steps = [
      "Tracked changes kept in the Word file, so every edit stays visible",
      "Version bumped from 1.0 to 1.1",
      "Clean copy with all changes accepted saved to SharePoint",
      "File with tracked changes emailed to the publisher",
      'Ask side updated: "How do I extend my loan?" now cites WI-102 v1.1',
    ];
    const list = $("timeline");
    list.replaceChildren(...steps.map((s) => el("li", "", s)));
    list.hidden = false;
  });
}

// ---------- FAQ auto-add ----------

const NEEDED = 10;
const NEW_PEOPLE = ["Dana", "Wes", "Kira", "Omar", "Bea"];

function renderFaq(message = "") {
  const count = state.askers.size;
  $("meter-fill").style.width = `${Math.min(100, (count / NEEDED) * 100)}%`;
  $("tally").textContent = `${Math.min(count, NEEDED)} of ${NEEDED} different people`;
  $("faq-msg").textContent = message;
  $("new-person").disabled = state.faqAdded;
  $("same-person").disabled = state.faqAdded;

  const list = $("faq");
  const entries = state.faqAdded
    ? [...FAQ, ["Do I return the charger too?", "Yes. Bring the laptop and its charger to the help desk. See WI-102, step 5.", true, true]]
    : FAQ;
  list.replaceChildren();
  for (const [q, a, auto, fresh] of entries) {
    const dt = el("dt", fresh ? "fresh" : "", q);
    if (auto) dt.append(el("span", "auto", fresh ? "just added" : "auto-added"));
    list.append(dt, el("dd", "", a));
  }
}

function setUpFaq() {
  $("same-person").addEventListener("click", () => renderFaq("Sam already counted, so the tally stays the same."));
  $("new-person").addEventListener("click", () => {
    const name = NEW_PEOPLE.find((n) => !state.askers.has(n));
    state.askers.add(name);
    if (state.askers.size >= NEEDED) {
      state.faqAdded = true;
      renderFaq(`${name} makes 10 different people. The question was added to the FAQ.`);
    } else {
      renderFaq(`${name} counted. ${NEEDED - state.askers.size} more to go.`);
    }
  });
  renderFaq();
}

// ---------- tabs ----------

function show(id) {
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    const on = tab.getAttribute("aria-controls") === id;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
  }
  for (const panel of document.querySelectorAll('[role="tabpanel"]')) panel.hidden = panel.id !== id;
}

function setUpTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab.getAttribute("aria-controls")));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next.getAttribute("aria-controls"));
      next.focus();
    });
  });
  show("p-ask");
}

setUpTabs();
setUpAsk();
setUpReview();
setUpFaq();

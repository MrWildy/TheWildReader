/* =========================
   THEWILDREADER
   ASSISTANT LOGIC
   Clean, human, concise
========================= */

document.addEventListener("DOMContentLoaded", () => {
  const chatBox = document.getElementById("chat-box");
  const categoryView = document.getElementById("categoryView");
  const questionView = document.getElementById("questionView");
  const backBtn = document.getElementById("backBtn");
  const backTopBtn = document.getElementById("backTopBtn");

  const categoryButtons = document.querySelectorAll("[data-category]");

  if (!chatBox || !categoryView || !questionView || !backBtn) return;

  const DISCORD_URL = "https://discord.gg/KVRkRfpJdD";

  const questionBank = {
    general: [
      {
        question: "What is TheWildReader?",
        title: "What it is",
        body: [
          "TheWildReader is an open-source Python project that opens a folder as a workspace and helps people understand what is inside it.",
          "It is not just a file viewer. It tries to explain the folder in plain English, so you can get the point fast without digging through every file manually.",
          "That makes it useful for scripts, mixed folders, and unknown stuff that looks messy at first glance."
        ]
      },
      {
        question: "How do I use it?",
        title: "How it works",
        body: [
          "You open a folder, let it scan the workspace, and then inspect the files it finds.",
          "From there, it shows readable content where possible, pulls useful data from binaries, and gives you a cleaner picture of what the folder is doing.",
          "It is meant to feel simple on the surface and useful underneath."
        ]
      },
      {
        question: "Is it free?",
        title: "Cost",
        body: [
          "Yes. The project is open source, so people can use it for free.",
          "The idea is to keep it open, share it through your Discord community, and let people improve it over time.",
          "That is part of the point: easy access, no weird gatekeeping."
        ]
      }
    ],

    analysis: [
      {
        question: "How does risk scoring work?",
        title: "Risk scoring",
        body: [
          "The risk score is an estimate. It is there to help you decide what looks worth checking first.",
          "Things like suspicious strings, strange entropy, binary-heavy content, and network indicators can push the score up.",
          "It is more of a triage signal than a final answer."
        ]
      },
      {
        question: "What is entropy?",
        title: "Entropy",
        body: [
          "Entropy is a rough way to describe how random or packed a file looks.",
          "Higher entropy can point to compressed, obfuscated, or otherwise harder-to-read content.",
          "It does not prove anything by itself, but it is a useful clue when something feels off."
        ]
      },
      {
        question: "What does it detect?",
        title: "Detected signals",
        body: [
          "It looks for useful clues like readable strings, metadata, size, file type hints, and signs that something may be unusual.",
          "For plain text and scripts, that can mean visible code. For binaries, it leans on indirect signals instead.",
          "The goal is to help you understand the file, not pretend it has magic decompiler powers."
        ]
      }
    ],

    files: [
      {
        question: "What file types work best?",
        title: "Best file types",
        body: [
          "Scripts, text files, config files, logs, and documentation are the easiest to read and explain.",
          "Those are the files where the tool can show context fast and make the workspace easier to understand.",
          "Even a messy folder becomes a lot clearer once the readable files are grouped properly."
        ]
      },
      {
        question: "Can it read binaries?",
        title: "Binary handling",
        body: [
          "Not in the sense of fully reading compiled source code.",
          "What it can do is pull strings, check metadata, look at entropy, and surface patterns that still tell you a lot.",
          "That means you can still learn something useful even when the file is not human-readable."
        ]
      },
      {
        question: "What shows up in the preview?",
        title: "Preview output",
        body: [
          "The preview can show readable text, code, strings, metadata, and other quick context depending on the file type.",
          "For files that are not readable, it falls back to the next best signals instead of forcing fake source code.",
          "That keeps the result honest and practical."
        ]
      }
    ],

    security: [
      {
        question: "Does it run files?",
        title: "Safety",
        body: [
          "No. It is meant to inspect files, not execute them.",
          "The idea is to read, explain, and surface signals before anything is opened elsewhere.",
          "That is a big part of why the tool exists in the first place."
        ]
      },
      {
        question: "Can it help spot malware?",
        title: "Security use",
        body: [
          "It can help you notice suspicious signs, but it is not a full security product.",
          "Think of it as a smart first look: strings, indicators, entropy, and structure all help you decide what deserves a deeper check.",
          "That makes it useful for triage, not final judgment."
        ]
      },
      {
        question: "What happens to my data?",
        title: "Data handling",
        body: [
          "The site is just a presentation layer for the project. The app itself is meant to work locally in the user’s workspace.",
          "For the website, the safest approach is to keep the messaging clear: inspect locally, explain locally, and keep the project open and simple.",
          "That keeps the idea easy to trust and easy to understand."
        ]
      }
    ]
  };

  function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
  }

  function scrollChatToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function clearActiveCategoryButtons() {
    categoryButtons.forEach((button) => button.classList.remove("is-active"));
  }

  function renderCategoryView() {
    categoryView.classList.remove("hidden");
    questionView.classList.add("hidden");
    backBtn.classList.add("hidden");
    questionView.innerHTML = "";
    clearActiveCategoryButtons();
  }

  function renderQuestionView(categoryKey) {
    const list = questionBank[categoryKey] || [];

    categoryView.classList.add("hidden");
    questionView.classList.remove("hidden");
    backBtn.classList.remove("hidden");
    questionView.innerHTML = "";

    list.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "prompt-chip";
      btn.innerHTML = `
        <i class="fa-solid fa-comment-dots"></i>
        <span>${escapeHTML(item.question)}</span>
      `;

      btn.addEventListener("click", () => {
        sendQuestion(item.question);
      });

      questionView.appendChild(btn);
    });
  }

  function createUserMessage(question) {
    const message = document.createElement("div");
    message.className = "chat-message user";

    message.innerHTML = `
      <div class="message-icon" aria-hidden="true">
        <i class="fa-solid fa-user"></i>
      </div>
      <div class="message-body">
        <p class="chat-question">${escapeHTML(question)}</p>
      </div>
    `;

    chatBox.appendChild(message);
    scrollChatToBottom();
  }

  function createAssistantMessage({ title, body, action }) {
    const message = document.createElement("div");
    message.className = "chat-message assistant";

    const paragraphs = (Array.isArray(body) ? body : [String(body ?? "")])
      .map((text) => `<p>${escapeHTML(text)}</p>`)
      .join("");

    message.innerHTML = `
      <div class="message-icon" aria-hidden="true">
        <i class="fa-solid fa-brain"></i>
      </div>
      <div class="message-body">
        <div class="assistant-response">
          <div class="assistant-response-header">
            <i class="fa-solid fa-brain"></i>
            <strong>${escapeHTML(title || "TheWildReader Assistant")}</strong>
          </div>
          <div class="assistant-response-body">
            ${paragraphs}
          </div>
        </div>
      </div>
    `;

    if (action === "discord") {
      const bodyWrap = message.querySelector(".assistant-response-body");
      const linkWrap = document.createElement("p");
      linkWrap.innerHTML = `
        <a href="${DISCORD_URL}" target="_blank" rel="noreferrer" class="btn btn-primary" style="width: fit-content; margin-top: 4px;">
          <i class="fa-brands fa-discord"></i>
          Join Discord
        </a>
      `;
      bodyWrap.appendChild(linkWrap);
    }

    chatBox.appendChild(message);
    scrollChatToBottom();
  }

  function addTypingIndicator() {
    const typing = document.createElement("div");
    typing.className = "chat-message assistant typing-message";

    typing.innerHTML = `
      <div class="message-icon" aria-hidden="true">
        <i class="fa-solid fa-brain"></i>
      </div>
      <div class="message-body">
        <div class="assistant-response">
          <div class="assistant-response-header">
            <i class="fa-solid fa-magnifying-glass"></i>
            <strong>Analyzing</strong>
          </div>
          <div class="typing-dots" aria-label="Typing">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    `;

    chatBox.appendChild(typing);
    scrollChatToBottom();
    return typing;
  }

  function getResponse(question) {
    for (const category of Object.values(questionBank)) {
      const match = category.find((item) => item.question === question);
      if (match) return match;
    }

    return {
      title: "Quick answer",
      body: [
        "TheWildReader is built to feel like a real file-analysis workspace, not just a landing page.",
        "The main idea is simple: open a folder, inspect the files, extract useful signals, and explain the result in a way people can actually read.",
        `For "${question}", the short version is that the tool is made to be practical, clear, and easy to use.`
      ]
    };
  }

  function sendQuestion(question) {
    const cleanQuestion = String(question || "").trim();
    if (!cleanQuestion) return;

    createUserMessage(cleanQuestion);

    const typing = addTypingIndicator();

    window.setTimeout(() => {
      typing.remove();

      const response = getResponse(cleanQuestion);
      createAssistantMessage(response);
    }, 650);
  }

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      clearActiveCategoryButtons();
      button.classList.add("is-active");
      renderQuestionView(button.dataset.category);
    });
  });

  backBtn.addEventListener("click", () => {
    renderCategoryView();
  });

  if (backTopBtn) {
    backTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.sendQuestion = sendQuestion;
});

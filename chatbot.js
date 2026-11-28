(() => {
    // Paste your Cloudflare Worker URL here. While empty, the widget runs in demo mode with canned answers.
    const CHAT_ENDPOINT = "";
  
    const GREETING = "Hi! I’m Abdullah’s portfolio assistant. Ask me about his experience, projects, or skills.";
    const CHIPS = ["What does Abdullah do?", "Tell me about his AI work", "Is he available for hire?"];
    const DEMO = [
      [/ai|llm|automation|crm|zapier/i, "At This Agency (UK, remote) Abdullah built AI automation pipelines that bring LLM-driven workflows into GHL CRM, plus API integrations through webhooks, Zapier, Make, and Stripe."],
      [/research|ethic|death|kino|django/i, "As a Colby research assistant he worked on Ethical Computing Narratives with Professor Stacy Doore, built AI-driven indexing for the Kino Lab film repository, and a Django backend for the research database."],
      [/happy|intern|dubai/i, "At HappyTenant in Dubai he shipped the Likely to Sell logic and the Transaction Form Coordinator, and connected frontend components to REST APIs."],
      [/skill|stack|python|tech/i, "Python, Java, C#, JavaScript, MERN, SQL, FastAPI, PyTorch, Hugging Face, and automation tools like Zapier, Make, and n8n."],
      [/hire|avail|freelance|contact|email/i, "He is open for freelance work and roles. Email ashahz25@colby.edu or use the contact form below."],
      [/school|college|colby|educat|gpa/i, "Abdullah has a BS in Computer Science & Mathematics from Colby College (GPA 3.70, Dean’s List)."],
      [/do|who|about/i, "Abdullah is an AI & software engineer and web designer: LLM automation, full-stack apps, and polished interfaces."],
    ];
    const demoAnswer = (q) => (DEMO.find(([re]) => re.test(q)) || [0, "I don’t have that detail yet. Try asking about his AI work, research, skills, or availability."])[1];
  
    // ---- UI ----
    const root = document.createElement("div");
    root.className = "chat";
    root.innerHTML = `
      <button class="chat__launch" type="button" aria-label="Open chat" aria-expanded="false">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>
      </button>
      <section class="chat__panel" aria-label="Portfolio assistant" hidden>
        <header class="chat__head"><div><strong>Ask about Abdullah</strong><span>AI assistant</span></div><button class="chat__close" type="button" aria-label="Close chat">×</button></header>
        <div class="chat__log" aria-live="polite"></div>
        <div class="chat__chips"></div>
        <form class="chat__form"><input class="chat__input" placeholder="Type your question..." maxlength="500" autocomplete="off"><button class="chat__send" type="submit">Send</button></form>
      </section>`;
    document.body.append(root);
  
    const $ = (s) => root.querySelector(s);
    const panel = $(".chat__panel"), launch = $(".chat__launch"), log = $(".chat__log"), input = $(".chat__input"), chips = $(".chat__chips");
    const history = [];
    let busy = false;
  
    const add = (role, text) => {
      const el = document.createElement("div");
      el.className = "chat__msg chat__msg--" + role;
      el.textContent = text;           // textContent keeps model output from injecting HTML
      log.append(el); log.scrollTop = log.scrollHeight;
      return el;
    };
    const toggle = (open) => {
      panel.hidden = !open; launch.setAttribute("aria-expanded", open);
      root.classList.toggle("is-open", open);
      if (open) { if (!log.children.length) add("bot", GREETING); input.focus(); }
    };
    launch.addEventListener("click", () => toggle(panel.hidden));
    $(".chat__close").addEventListener("click", () => toggle(false));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });
  
    CHIPS.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.className = "chat__chip"; b.textContent = t; b.onclick = () => send(t); chips.append(b); });
  
    async function ask() {
      if (!CHAT_ENDPOINT) { await new Promise(r => setTimeout(r, 600)); return demoAnswer(history[history.length - 1].content); }
      const r = await fetch(CHAT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-10) }) });
      if (!r.ok) throw new Error("bad status " + r.status);
      return (await r.json()).reply;
    }
  
    async function send(text) {
      text = text.trim(); if (!text || busy) return;
      busy = true; chips.hidden = true; input.value = "";
      add("user", text); history.push({ role: "user", content: text });
      const typing = add("bot", "…"); typing.classList.add("is-typing");
      try {
        const answer = await ask();
        typing.classList.remove("is-typing"); typing.textContent = answer;
        history.push({ role: "assistant", content: answer });
      } catch (e) {
        console.error(e); typing.classList.remove("is-typing");
        typing.textContent = "Sorry, I’m having trouble right now. You can email ashahz25@colby.edu instead.";
        history.pop();
      }
      busy = false; log.scrollTop = log.scrollHeight;
    }
    $(".chat__form").addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  })();

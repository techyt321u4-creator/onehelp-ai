/* =========================================================
   ONEHELP Application Logic — All 8 Screens + Firebase Auth
   ========================================================= */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import { firebaseConfig, isFirebaseConfigured } from './firebase-config.js';

let auth = null;
let provider = null;
const firebaseReady = isFirebaseConfigured();

if (firebaseReady) {
  const fbApp = initializeApp(firebaseConfig);
  auth = getAuth(fbApp);
  provider = new GoogleAuthProvider();
}

(() => {
  const state = {
    user: {
      name: 'Arjun Menon',
      email: 'arjun.menon@gmail.com',
      initials: 'AM',
    },
    theme: 'dark',
    lang: 'bilingual',
    chatCount: 1,
    quizSolved: 0,
    quizScore: 0,
    quizAnswered: {},
    splashTimer: null,
  };

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function showToast(msg) {
    const toast = $('#toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.add('hidden'), 2800);
  }

  function getInitials(name) {
    return (name || 'OH')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'OH';
  }

  /* ---------------------------------------------------------
     1. SPLASH SCREEN
     --------------------------------------------------------- */
  function startSplash() {
    $('#splash-screen').classList.add('active');
    $('#login-screen').classList.remove('active');
    $('#app-shell').classList.add('hidden');

    // Restart progress bar animation
    const bar = $('.splash-loader-bar');
    bar.style.animation = 'none';
    void bar.offsetWidth;
    bar.style.animation = 'loadProgress 2.2s ease forwards';

    clearTimeout(state.splashTimer);
    state.splashTimer = setTimeout(goToLogin, 2300);
  }

  function goToLogin() {
    clearTimeout(state.splashTimer);
    $('#splash-screen').classList.remove('active');
    $('#login-screen').classList.add('active');
  }

  $('#splash-skip-btn').addEventListener('click', goToLogin);

  /* ---------------------------------------------------------
     2. LOGIN – CONTINUE WITH GOOGLE (Firebase + Demo Fallback)
     --------------------------------------------------------- */
  function enterApp(user) {
    state.user = user;
    syncUserUI();
    $('#login-screen').classList.remove('active');
    $('#google-modal').classList.add('hidden');
    $('#app-shell').classList.remove('hidden');
    switchView('home');
    showToast(`Welcome, ${user.name}! • സ്വാഗതം`);
  }

  function syncUserUI() {
    $('#sidebar-user-name').textContent = state.user.name;
    $('#sidebar-user-email').textContent = state.user.email;
    $('#sidebar-avatar').textContent = state.user.initials;
    $('#mobile-profile-btn').textContent = state.user.initials;
    $('#profile-avatar-lg').textContent = state.user.initials;
    $('#profile-user-name').textContent = state.user.name;
    $('#profile-user-email').textContent = state.user.email;
  }

  window.googleLogin = async () => {
    if (auth && provider) {
      try {
        await signInWithPopup(auth, provider);
      } catch (error) {
        showToast('Login failed: ' + error.message);
      }
    } else {
      $('#google-modal').classList.remove('hidden');
    }
  };

  if (auth) {
    onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        enterApp({
          name: fbUser.displayName || 'ONEHELP User',
          email: fbUser.email || 'user@onehelp.ai',
          initials: getInitials(fbUser.displayName || fbUser.email),
        });
      }
    });
  }

  $('#google-login-btn').addEventListener('click', window.googleLogin);

  $('#close-google-modal').addEventListener('click', () => {
    $('#google-modal').classList.add('hidden');
  });

  $$('.account-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      enterApp({
        name: btn.dataset.name,
        email: btn.dataset.email,
        initials: btn.dataset.initials,
      });
    });
  });

  $('#custom-google-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#custom-name-input').value.trim();
    const email = $('#custom-email-input').value.trim();
    if (!name || !email) return;
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
    enterApp({ name, email, initials: initials || 'OH' });
  });

  $('#guest-login-btn').addEventListener('click', () => {
    enterApp({
      name: 'Guest Explorer',
      email: 'guest@onehelp.ai',
      initials: 'GE',
    });
  });

  /* ---------------------------------------------------------
     NAVIGATION & THEME / LANGUAGE
     --------------------------------------------------------- */
  function switchView(target) {
    $$('.view-panel').forEach((p) => p.classList.remove('active'));
    const panel = $(`#view-${target}`);
    if (panel) panel.classList.add('active');

    $$('.nav-item, .m-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === target);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $$('.nav-item, .m-nav-item, #sidebar-user-btn, #mobile-profile-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.target) switchView(btn.dataset.target);
    });
  });

  $$('[data-jump]').forEach((card) => {
    card.addEventListener('click', () => switchView(card.dataset.jump));
  });

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    $('#profile-theme-toggle').textContent =
      theme === 'dark' ? 'Switch to Light' : 'Switch to Dark';
  }

  $('#profile-theme-toggle').addEventListener('click', () => {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  $('#mobile-theme-toggle').addEventListener('click', () => {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  function setLang(lang) {
    state.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    $$('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.langMode === lang));
    $('#profile-lang-select').value = lang;
  }

  $$('.lang-btn').forEach((b) => {
    b.addEventListener('click', () => setLang(b.dataset.langMode));
  });

  $('#profile-lang-select').addEventListener('change', (e) => {
    setLang(e.target.value);
  });

  /* ---------------------------------------------------------
     3. HOME – AI ASSISTANT
     --------------------------------------------------------- */
  const chatMessages = $('#chat-messages');

  function appendMessage(role, html, jumpTarget = null, jumpLabel = '') {
    const msg = document.createElement('div');
    msg.className = `msg ${role}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    msg.innerHTML = `
      <div class="msg-meta">
        <span>${role === 'ai' ? '✦ ONEHELP AI' : state.user.name}</span>
        <span>${time}</span>
      </div>
      <div>${html}</div>
    `;
    if (jumpTarget) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'msg-jump-btn';
      btn.textContent = jumpLabel;
      btn.addEventListener('click', () => switchView(jumpTarget));
      msg.appendChild(btn);
    }
    chatMessages.appendChild(msg);
    requestAnimationFrame(() => {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    });
  }

  function initChatGreeting() {
    chatMessages.innerHTML = '';
    appendMessage(
      'ai',
      `Hello <strong>${state.user.name}</strong>! I am <strong>ONEHELP</strong>.<br/>
       നമസ്കാരം! പഠനം (Education), ജോലി (Career), ടെക്നോളജി (Technology), അടിയന്തര സഹായം (Emergency) എന്നിവയിൽ ഞാൻ നിങ്ങളെ സഹായിക്കാം.`
    );
  }

  function generateAIResponse(query) {
    const q = query.toLowerCase();
    if (q.includes('emergency') || q.includes('sos') || q.includes('112') || q.includes('ambulance') || q.includes('അടിയന്തര')) {
      return {
        html: `<strong>Immediate Emergency Helplines (India / Kerala):</strong><br/>
               • <strong>112</strong> — National Emergency (Police, Fire, Medical)<br/>
               • <strong>108</strong> — Ambulance | <strong>100</strong> — Police | <strong>101</strong> — Fire<br/>
               അടിയന്തര സാഹചര്യങ്ങളിൽ ഉടൻ <strong>112</strong> അല്ലെങ്കിൽ <strong>108</strong> വിളിക്കുക.`,
        jump: 'emergency',
        label: 'Open Emergency Directory →',
      };
    }
    if (q.includes('photosynthesis') || q.includes('study') || q.includes('exam') || q.includes('psc') || q.includes('പഠന')) {
      return {
        html: `<strong>Photosynthesis (പ്രകാശസംശ്ലേഷണം):</strong><br/>
               Plants convert sunlight, water (H₂O), and CO₂ into glucose and oxygen inside chloroplasts.<br/>
               <em>സൂര്യപ്രകാശത്തിന്റെ സഹായത്താൽ സസ്യങ്ങൾ ആഹാരം നിർമ്മിക്കുന്ന പ്രക്രിയയാണിത്.</em>`,
        jump: 'education',
        label: 'Open Education (പഠനസഹായം) →',
      };
    }
    if (q.includes('job') || q.includes('interview') || q.includes('resume') || q.includes('career') || q.includes('ജോലി')) {
      return {
        html: `<strong>Career &amp; Interview Tip (ജോലി സഹായം):</strong><br/>
               Use the <strong>STAR</strong> method (Situation, Task, Action, Result) and highlight measurable impact in your resume.<br/>
               You can generate a tailored resume summary and practice mock questions in the Career hub.`,
        jump: 'career',
        label: 'Open Career (ജോലി സഹായം) →',
      };
    }
    if (q.includes('wi-fi') || q.includes('wifi') || q.includes('code') || q.includes('error') || q.includes('tech') || q.includes('ടെക്')) {
      return {
        html: `<strong>Quick Tech Fix (ടെക്നിക്കൽ സഹായം):</strong><br/>
               1. Toggle Airplane Mode for 10 seconds.<br/>
               2. Forget the Wi-Fi network &amp; reconnect, or switch DNS to <code>1.1.1.1</code>.<br/>
               3. Restart your router if packet loss persists.`,
        jump: 'technology',
        label: 'Open Technology Hub →',
      };
    }
    return {
      html: `Here is a quick summary for <strong>"${query}"</strong>:<br/>
             • Break the goal into 3 clear steps and start with the highest-impact action.<br/>
             • Need structured study notes, career templates, tech diagnostics, or emergency info? Use the Quick Hubs on the right!`,
      jump: null,
      label: '',
    };
  }

  window.sendMessage = async () => {
    const input = $('#chat-input');
    const question = input.value.trim();
    if (!question) return;

    appendMessage('user', question);
    input.value = '';
    state.chatCount += 1;
    $('#stat-chats').textContent = state.chatCount;

    const btn = $('#chat-send-btn');
    btn.disabled = true;

    try {
      if (auth?.currentUser) {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
          },
          body: JSON.stringify({ question }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'AI request failed');
        appendMessage('ai', data.answer);
        return;
      }
      throw new Error('Demo mode');
    } catch (_err) {
      setTimeout(() => {
        const res = generateAIResponse(question);
        appendMessage('ai', res.html, res.jump, res.label);
      }, 280);
    } finally {
      btn.disabled = false;
    }
  };

  window.askCategory = (category) => {
    $('#chat-input').value = 'Please help me with ' + category + '.';
    window.sendMessage();
  };

  $('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    window.sendMessage();
  });

  $$('.prompt-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('#chat-input').value = chip.dataset.prompt;
      $('#chat-form').dispatchEvent(new Event('submit'));
    });
  });

  $('#clear-chat-btn').addEventListener('click', () => {
    initChatGreeting();
    showToast('Started a fresh AI conversation');
  });

  $('#voice-input-btn').addEventListener('click', () => {
    const sample = 'Explain Newtons Second Law in Malayalam';
    $('#chat-input').value = sample;
    showToast('Voice captured: "Explain Newtons Second Law in Malayalam"');
  });

  /* ---------------------------------------------------------
     4. EDUCATION – പഠനസഹായം
     --------------------------------------------------------- */
  const eduData = {
    science: {
      title: 'Science • Newton’s Second Law (F = ma)',
      body: `Force equals mass multiplied by acceleration. Greater mass requires more force to accelerate.<br/>
             <strong>മലയാളം:</strong> ഒരു വസ്തുവിലുണ്ടാകുന്ന ആക്കവ്യത്യാസത്തിന്റെ നിരക്ക് അതിൽ പ്രയോഗിക്കുന്ന ബലത്തിന് നേർ അനുപാതത്തിലായിരിക്കും.`,
    },
    math: {
      title: 'Mathematics • Quadratic Formula',
      body: `For <code>ax² + bx + c = 0</code>, the roots are <code>x = (-b ± √(b² - 4ac)) / 2a</code>.<br/>
             <strong>മലയാളം:</strong> ദ്വിമാന സമവാക്യങ്ങളുടെ മൂല്യങ്ങൾ കണ്ടെത്താൻ ഈ സൂത്രവാക്യം ഉപയോഗിക്കുന്നു.`,
    },
    coding: {
      title: 'Coding • Async / Await in JavaScript',
      body: `<code>async</code> functions return a Promise, and <code>await</code> pauses execution cleanly until the Promise resolves.<br/>
             <strong>മലയാളം:</strong> സെർവറിൽ നിന്നുള്ള ഡാറ്റ കാത്തിരുന്ന് ലഭിക്കാൻ <code>async/await</code> ഉപയോഗിക്കുന്നു.`,
    },
    psc: {
      title: 'Kerala PSC / GK • Quick Revision',
      body: `• First Digital State in India: <strong>Kerala</strong><br/>
             • Longest river in Kerala: <strong>Periyar (244 km)</strong><br/>
             • കേരളത്തിലെ ആദ്യത്തെ സമ്പൂർണ്ണ സാക്ഷരതാ നഗരം: <strong>കോട്ടയം</strong>`,
    },
  };

  function renderEduExplain(subject, customTopic = '') {
    const data = eduData[subject] || eduData.science;
    const heading = customTopic ? `Topic: ${customTopic}` : data.title;
    $('#edu-output').innerHTML = `
      <h3>${heading}</h3>
      <p>${customTopic ? `<strong>AI Study Note:</strong> ${customTopic} — focus on core definitions, real-world examples, and 2 practice problems. (${data.body})` : data.body}</p>
    `;
  }

  $$('#edu-subject-chips .filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#edu-subject-chips .filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderEduExplain(chip.dataset.subject);
    });
  });

  $('#edu-explain-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const active = $('#edu-subject-chips .filter-chip.active')?.dataset.subject || 'science';
    const topic = $('#edu-topic-input').value.trim();
    renderEduExplain(active, topic);
  });

  const quizItems = [
    {
      q: '1. Which gas do plants absorb during Photosynthesis? (പ്രകാശസംശ്ലേഷണത്തിന് സസ്യങ്ങൾ സ്വീകരിക്കുന്ന വാതകം?)',
      opts: ['Oxygen', 'Carbon Dioxide (CO₂)', 'Nitrogen'],
      ans: 1,
    },
    {
      q: '2. What is the SI unit of Force? (ബലത്തിന്റെ SI യൂണിറ്റ് ഏത്?)',
      opts: ['Joule', 'Watt', 'Newton'],
      ans: 2,
    },
    {
      q: '3. Which is the longest river in Kerala? (കേരളത്തിലെ ഏറ്റവും നീളം കൂടിയ നദി?)',
      opts: ['Periyar (പെരിയാർ)', 'Bharathapuzha', 'Pamba'],
      ans: 0,
    },
  ];

  function renderQuiz() {
    const container = $('#edu-quiz-container');
    container.innerHTML = '';
    quizItems.forEach((item, idx) => {
      const wrap = document.createElement('div');
      wrap.style.marginBottom = '14px';
      wrap.innerHTML = `<div class="quiz-question">${item.q}</div>`;
      const optsDiv = document.createElement('div');
      optsDiv.className = 'quiz-options';

      item.opts.forEach((opt, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (state.quizAnswered[idx] !== undefined) return;
          state.quizAnswered[idx] = optIdx;
          if (optIdx === item.ans) {
            btn.classList.add('correct');
            state.quizScore += 1;
          } else {
            btn.classList.add('wrong');
            optsDiv.children[item.ans].classList.add('correct');
          }
          state.quizSolved += 1;
          $('#quiz-score-badge').textContent = `Score: ${state.quizScore}/${quizItems.length}`;
          $('#stat-quizzes').textContent = state.quizSolved;
        });
        optsDiv.appendChild(btn);
      });
      wrap.appendChild(optsDiv);
      container.appendChild(wrap);
    });
  }

  $('#study-checklist').addEventListener('change', () => {
    const boxes = $$('#study-checklist input[type="checkbox"]');
    const done = boxes.filter((b) => b.checked).length;
    const pct = Math.round((done / boxes.length) * 100);
    $('#study-progress-bar').style.width = `${pct}%`;
    $('#study-progress-text').textContent = `${done}/${boxes.length} done`;
  });

  /* ---------------------------------------------------------
     5. CAREER – ജോലി സഹായം
     --------------------------------------------------------- */
  function generateResume() {
    const role = $('#career-role').value.trim() || 'Software Engineer';
    const exp = $('#career-exp').value;
    const skills = $('#career-skills').value.trim();
    $('#career-resume-output').innerHTML = `
      <h3>ATS Resume Summary</h3>
      <p>Results-driven <strong>${role}</strong> (${exp}) skilled in <strong>${skills}</strong>. Proven track record of building scalable, user-centric solutions and collaborating across agile teams to deliver measurable business impact.</p>
      <p class="muted-text"><strong>Malayalam Tip:</strong> നിങ്ങളുടെ പ്രോജക്റ്റുകളുടെ ഫലങ്ങൾ (ഉദാ: "30% വേഗത വർദ്ധിപ്പിച്ചു") സംഖ്യകളായി ഉൾപ്പെടുത്തുക.</p>
    `;
  }

  $('#career-resume-form').addEventListener('submit', (e) => {
    e.preventDefault();
    generateResume();
    showToast('Resume summary generated!');
  });

  const interviewTracks = {
    tech: {
      q: 'Q: Tell me about a challenging bug you solved and how you debugged it.',
      tip: 'Structure with Context → Root Cause → Fix → Prevention (tests/monitoring).',
    },
    govt: {
      q: 'Q: How would you use digital governance to improve public service delivery in Kerala?',
      tip: 'Mention transparency, Akshaya/e-District accessibility, and multilingual citizen support.',
    },
    business: {
      q: 'Q: How do you handle a skeptical client during a product demo?',
      tip: 'Listen actively, validate their concern, and demonstrate ROI with a real case study.',
    },
  };

  function renderInterview(track) {
    const data = interviewTracks[track] || interviewTracks.tech;
    $('#interview-coach-box').innerHTML = `
      <div class="output-box">
        <h3>${data.q}</h3>
        <p><strong>AI Coach Tip:</strong> ${data.tip}</p>
      </div>
    `;
  }

  $$('#interview-track-chips .filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#interview-track-chips .filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderInterview(chip.dataset.track);
    });
  });

  /* ---------------------------------------------------------
     6. TECHNOLOGY – ടെക്നിക്കൽ സഹായം
     --------------------------------------------------------- */
  const techIssues = {
    wifi: {
      title: 'Wi-Fi / Network Diagnostics (നെറ്റ്‌വർക്ക് പരിഹാരം)',
      steps: [
        'Toggle Airplane Mode ON for 10 seconds, then OFF.',
        'Forget the Wi-Fi network and reconnect; set DNS to <code>1.1.1.1</code> or <code>8.8.8.8</code>.',
        'Reboot router if signal is strong but pages do not load.',
      ],
    },
    slow: {
      title: 'Slow Phone / PC Fix (വേഗത കൂട്ടാൻ)',
      steps: [
        'Clear browser cache and remove unused background startup apps.',
        'Keep at least 15–20% free storage so virtual memory works smoothly.',
        'Check for OS security updates and restart the device.',
      ],
    },
    battery: {
      title: 'Battery Drain Fix (ബാറ്ററി ലാഭിക്കാൻ)',
      steps: [
        'Check Battery Usage in Settings to spot rogue background apps.',
        'Reduce screen brightness / enable Adaptive Brightness and Dark Mode.',
        'Turn off Bluetooth, Hotspot, and GPS when not needed.',
      ],
    },
    scam: {
      title: 'Phishing & Scam Protection (സൈബർ സുരക്ഷ)',
      steps: [
        'Never share OTP, UPI PIN, or CVV—no bank asks for these.',
        'Verify shortened links before clicking; check official domain spelling.',
        'Report financial cyber fraud immediately by dialing <strong>1930</strong>.',
      ],
    },
  };

  function renderTechDiag(issue) {
    const d = techIssues[issue] || techIssues.wifi;
    $('#tech-diag-output').innerHTML = `
      <h3>${d.title}</h3>
      <ol>${d.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    `;
  }

  $$('#tech-issue-chips .filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#tech-issue-chips .filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderTechDiag(chip.dataset.issue);
    });
  });

  const codeFixes = {
    typeerror: {
      title: 'Fix: Optional Chaining (?.) & Nullish Coalescing',
      code: `// Safe property access\nconst userName = response?.user?.name ?? 'Guest';`,
    },
    cors: {
      title: 'Fix: Enable CORS Headers on Backend',
      code: `// Express.js middleware\napp.use(cors({ origin: 'https://your-app.com' }));`,
    },
    'python-key': {
      title: 'Fix: Use dict.get() with Default Value',
      code: `# Safe dictionary lookup\nrole = user_data.get("role", "member")`,
    },
  };

  function renderCodeFix() {
    const key = $('#tech-error-select').value;
    const item = codeFixes[key];
    $('#tech-code-output').innerHTML = `
      <h3>${item.title}</h3>
      <pre><code>${item.code}</code></pre>
    `;
  }

  $('#tech-code-form').addEventListener('submit', (e) => {
    e.preventDefault();
    renderCodeFix();
  });

  $('#pw-check-input').addEventListener('input', (e) => {
    const val = e.target.value;
    let score = 0;
    if (val.length >= 8) score += 25;
    if (val.length >= 12) score += 25;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 25;
    if (/[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) score += 25;

    const bar = $('#pw-meter-bar');
    bar.style.width = `${score}%`;
    bar.style.background =
      score <= 25 ? '#ef4444' : score <= 75 ? '#f59e0b' : '#10b981';
    $('#pw-feedback').textContent =
      score === 0
        ? 'Use 12+ characters with symbols, numbers & mixed case.'
        : score <= 50
        ? 'Weak / Moderate — add uppercase, numbers, and symbols.'
        : score <= 75
        ? 'Good — make it 12+ characters for maximum security.'
        : 'Strong password! ✓';
  });

  /* ---------------------------------------------------------
     7. EMERGENCY – അടിയന്തര സഹായ വിവരങ്ങൾ
     --------------------------------------------------------- */
  $$('.helpline-card').forEach((card) => {
    card.addEventListener('click', () => {
      const num = card.dataset.number;
      const label = card.dataset.label;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(num).catch(() => {});
      }
      showToast(`Dial ${num} — ${label} (Number copied)`);
    });
  });

  const firstAidData = {
    cpr: {
      title: 'CPR Steps (ഹൃദയാഘാതം / ശ്വാസതടസ്സം)',
      steps: [
        'Call <strong>112 / 108</strong> immediately and place person flat on a firm surface.',
        'Push hard and fast in the center of the chest (100–120 compressions/min, ~5 cm deep).',
        'Continue until medical help arrives or the person shows signs of life.',
      ],
    },
    burns: {
      title: 'Burns First Aid (പൊള്ളലേറ്റാൽ)',
      steps: [
        'Cool the burn under cool (not ice-cold) running water for 15–20 minutes.',
        'Do NOT apply toothpaste, butter, oil, or ice.',
        'Cover loosely with a clean, non-stick cloth and seek medical care for severe burns.',
      ],
    },
    bleeding: {
      title: 'Severe Bleeding (രക്തസ്രാവം തടയാൻ)',
      steps: [
        'Apply firm, direct pressure on the wound with a clean cloth or sterile gauze.',
        'Elevate the injured limb above heart level if possible.',
        'Do not remove soaked cloths; add fresh layers on top and call 108.',
      ],
    },
    snake: {
      title: 'Snake Bite Protocol (പാമ്പുകടിയേറ്റാൽ)',
      steps: [
        'Keep the person calm and still; immobilize the bitten limb below heart level.',
        'Do NOT cut the wound, suck out venom, or tie a tight tourniquet.',
        'Rush immediately to the nearest hospital with anti-venom (Dial 108).',
      ],
    },
  };

  function renderFirstAid(aid) {
    const d = firstAidData[aid] || firstAidData.cpr;
    $('#first-aid-output').innerHTML = `
      <h3>${d.title}</h3>
      <ol>${d.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    `;
  }

  $$('#first-aid-chips .filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#first-aid-chips .filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderFirstAid(chip.dataset.aid);
    });
  });

  $('#copy-sos-btn').addEventListener('click', () => {
    const contact = $('#sos-contact-input').value.trim();
    const sosText = `🚨 EMERGENCY SOS from ${state.user.name}: I need urgent help! Please call me or dial 112. Primary Contact: ${contact}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(sosText).catch(() => {});
    }
    showToast('SOS Alert message copied to clipboard!');
  });

  /* ---------------------------------------------------------
     8. PROFILE ACTIONS
     --------------------------------------------------------- */
  $('#replay-splash-btn').addEventListener('click', () => {
    startSplash();
  });

  window.logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    $('#app-shell').classList.add('hidden');
    $('#login-screen').classList.add('active');
    showToast('Signed out of ONEHELP');
  };

  $('#sign-out-btn').addEventListener('click', window.logout);

  /* ---------------------------------------------------------
     BOOT INITIALIZATION
     --------------------------------------------------------- */
  syncUserUI();
  initChatGreeting();
  renderEduExplain('science');
  renderQuiz();
  generateResume();
  renderInterview('tech');
  renderTechDiag('wifi');
  renderCodeFix();
  renderFirstAid('cpr');
  startSplash();
})();

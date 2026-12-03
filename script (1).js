document.addEventListener("DOMContentLoaded", () => {
  // Initial rumour dossiers
  const claims = [
    {
      id: 1,
      title: "Voice note claims city water supply will shut off for 72 hours tonight",
      verdict: "false",
      platform: "Messaging App",
      date: "Today",
      excerpt: "Forwarded audio cites an unnamed 'department insider' and urges residents to stockpile immediately.",
      summary: "The Municipal Water Authority confirmed normal operations and posted its scheduled maintenance map showing zero citywide shutdowns.",
      trail: [
        "Checked official Municipal Water Authority press portal — no emergency alert issued.",
        "Traced audio phrasing to a recycled 2023 hoax from a neighbouring region.",
        "Confirmed local pumping stations report standard pressure levels."
      ]
    },
    {
      id: 2,
      title: "Cropped video shows massive campus protest over fee hike",
      verdict: "misleading",
      platform: "Social Media",
      date: "Yesterday",
      excerpt: "Clip gained 45k views overnight with captions claiming it happened outside the main hall this morning.",
      summary: "The footage is real, but it was recorded during a 2019 festival crowd surge and re-uploaded with a fabricated caption.",
      trail: [
        "Reversed-searched a key frame — identical banner visible in a 2019 photo archive.",
        "Weather in the video shows heavy rain, whereas local skies were clear all week.",
        "Original uploader deleted the timestamp watermark before reposting."
      ]
    },
    {
      id: 3,
      title: "Screenshot alleges all final exams moved online permanently",
      verdict: "false",
      platform: "Screenshot / Meme",
      date: "2 days ago",
      excerpt: "A circulated image uses the university crest and claims an emergency senate vote happened overnight.",
      summary: "The Academic Registrar confirmed the screenshot was edited using inspect-element tools; exams remain in-person as scheduled.",
      trail: [
        "Font spacing and date format did not match official Registrar bulletins.",
        "University announcements page lists no senate meeting on that date.",
        "Official student portal still displays room assignments."
      ]
    },
    {
      id: 4,
      title: "Route 12 night buses detouring via Oak Street until Friday",
      verdict: "verified",
      platform: "Public Bulletin",
      date: "2 days ago",
      excerpt: "Commuters shared a notice stating Route 12 stops at Central Plaza are temporarily relocated.",
      summary: "Verified directly via City Transit Bulletin #204 and live route tracker updates.",
      trail: [
        "Matched bulletin #204 on the official City Transit website.",
        "Confirmed detour signage photographed at Central Plaza stop.",
        "Verified updated arrival estimates in the transit app."
      ]
    },
    {
      id: 5,
      title: "Unconfirmed reports of new free library printing quota starting Monday",
      verdict: "unverified",
      platform: "Word of Mouth",
      date: "3 days ago",
      excerpt: "Several study groups mentioned an expansion from 50 to 150 monthly pages, without linking a policy memo.",
      summary: "No written announcement has been published yet; library desk staff said changes are still under budget review.",
      trail: [
        "Reviewed student handbook and library FAQ — quota still listed at 50 pages.",
        "Reached out to library administration for written confirmation.",
        "Marked unverified until an official policy update is posted."
      ]
    },
    {
      id: 6,
      title: "Viral post says 'miracle herbal tea' cures seasonal flu in 6 hours",
      verdict: "misleading",
      platform: "Social Media",
      date: "4 days ago",
      excerpt: "Sponsored-style graphic cites 'Harvard doctors' without linking any study or clinical trial.",
      summary: "Warm fluids can soothe symptoms, but no clinical evidence shows any tea eliminates influenza in six hours.",
      trail: [
        "Searched medical literature — zero trials match the cited claim.",
        "No named researchers or institutions appear in the graphic.",
        "Account links to an unverified supplement storefront."
      ]
    }
  ];

  // Spread & Mutation Simulator stages
  const hopStages = [
    {
      badgeText: "Accurate Context",
      badgeClass: "verdict-verified",
      quote: "\"Building B's north elevator will be serviced from 1:00 PM to 2:30 PM on Thursday; please use the south stairs.\"",
      note: "Hop 1: Specific location, exact time window, and clear primary source."
    },
    {
      badgeText: "Context Trimmed",
      badgeClass: "verdict-unverified",
      quote: "\"Heads up, elevators in Building B are closed Thursday afternoon.\"",
      note: "Hop 2: The 90-minute maintenance window disappears, sounding like an all-day closure."
    },
    {
      badgeText: "Distorted Screenshot",
      badgeClass: "verdict-misleading",
      quote: "\"Building B closed?! Someone said none of the lifts work anymore because of an inspection fail.\"",
      note: "Hop 3: Routine maintenance is reinterpreted as a safety failure without evidence."
    },
    {
      badgeText: "Viral Rumour",
      badgeClass: "verdict-false",
      quote: "\"URGENT!! Building B evacuated and shut down indefinitely — share so nobody goes to campus today!!\"",
      note: "Hop 4: Emotional urgency and fabrication completely replace the original 90-minute elevator notice."
    }
  ];

  // DOM references
  const claimsGrid = document.getElementById("claimsGrid");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const totalClaimsCount = document.getElementById("totalClaimsCount");

  const themeToggle = document.getElementById("themeToggle");
  const claimInput = document.getElementById("claimInput");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const analysisTitle = document.getElementById("analysisTitle");
  const analysisSummary = document.getElementById("analysisSummary");
  const confidenceMeter = document.getElementById("confidenceMeter");
  const redFlagsList = document.getElementById("redFlagsList");
  const siftChecks = document.querySelectorAll(".sift-check");
  const chipBtns = document.querySelectorAll(".chip-btn");

  const hopBtns = document.querySelectorAll(".hop-btn");
  const hopTag = document.getElementById("hopTag");
  const hopQuote = document.getElementById("hopQuote");
  const hopNote = document.getElementById("hopNote");

  const submitForm = document.getElementById("submitForm");
  const evidenceModal = document.getElementById("evidenceModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const toast = document.getElementById("toast");

  let activeFilter = "all";

  // Helper: Show temporary toast
  function showToast(message) {
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.add("hidden"), 3000);
  }

  // Render Rumour Feed
  function renderClaims() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = claims.filter((item) => {
      const matchesFilter = activeFilter === "all" || item.verdict === activeFilter;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.excerpt.toLowerCase().includes(query) ||
        item.platform.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });

    totalClaimsCount.textContent = claims.length;
    claimsGrid.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card claim-card";
      card.innerHTML = `
        <div>
          <div class="claim-top">
            <span class="verdict-badge verdict-${item.verdict}">${item.verdict}</span>
            <span class="platform-tag">${item.platform} &bull; ${item.date}</span>
          </div>
          <h3 style="margin-top: 0.7rem;">${escapeHtml(item.title)}</h3>
          <p class="claim-excerpt" style="margin-top: 0.45rem;">${escapeHtml(item.excerpt)}</p>
        </div>
        <button class="btn btn-secondary inspect-btn" type="button" data-id="${item.id}">
          Inspect Evidence
        </button>
      `;
      claimsGrid.appendChild(card);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // Modal open/close
  function openModal(claimId) {
    const item = claims.find((c) => c.id === claimId);
    if (!item) return;

    const modalVerdict = document.getElementById("modalVerdict");
    modalVerdict.textContent = item.verdict;
    modalVerdict.className = `verdict-badge verdict-${item.verdict}`;

    document.getElementById("modalTitle").textContent = item.title;
    document.getElementById("modalMeta").textContent = `Origin: ${item.platform} • Logged: ${item.date}`;
    document.getElementById("modalSummary").textContent = item.summary;

    const trailEl = document.getElementById("modalTrail");
    trailEl.innerHTML = "";
    item.trail.forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      trailEl.appendChild(li);
    });

    evidenceModal.classList.remove("hidden");
  }

  function closeModal() {
    evidenceModal.classList.add("hidden");
  }

  claimsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".inspect-btn");
    if (btn) openModal(Number(btn.dataset.id));
  });

  closeModalBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Search & Filter events
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderClaims();
    });
  });

  searchInput.addEventListener("input", renderClaims);

  // Dark Mode Toggle
  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
  });

  // Claim Red-Flag Analyzer
  function analyzeClaim() {
    const text = claimInput.value.trim();
    if (!text) {
      showToast("Paste a claim or pick a sample first.");
      return;
    }

    const lower = text.toLowerCase();
    const redFlags = [];

    if (/urgent|breaking|shocking|immediately|panic|alert/.test(lower) || /!!+/.test(text)) {
      redFlags.push("High-urgency language or excessive punctuation designed to bypass critical thinking.");
    }
    if (/share before|forward this|deleted|they don't want|secret/.test(lower)) {
      redFlags.push("Virality pressure ('share before deleted' / secrecy framing) — classic hoax marker.");
    }
    if (/friend|uncle|someone said|rumour|insider|heard that/.test(lower)) {
      redFlags.push("Anonymous or secondhand attribution with no accountable primary source.");
    }
    if (!/official|bulletin|report|study|published|http|#|university|authority/.test(lower)) {
      redFlags.push("No verifiable document, reference number, or named official source detected.");
    }

    const checkedCount = Array.from(siftChecks).filter((c) => c.checked).length;
    const baseScore = Math.max(15, 85 - redFlags.length * 18);
    const finalScore = Math.min(100, baseScore + checkedCount * 5);

    confidenceMeter.style.width = `${finalScore}%`;
    redFlagsList.innerHTML = "";

    if (redFlags.length >= 2) {
      confidenceMeter.style.background = "#c53b27";
      analysisTitle.textContent = `High Rumour Risk (${finalScore}% Verification Readiness)`;
      analysisSummary.textContent = "Multiple manipulation signals found. Do not forward until confirmed by a primary source.";
    } else if (redFlags.length === 1) {
      confidenceMeter.style.background = "#d97706";
      analysisTitle.textContent = `Moderate Caution (${finalScore}% Verification Readiness)`;
      analysisSummary.textContent = "One caution signal detected. Complete the remaining SIFT steps before sharing.";
    } else {
      confidenceMeter.style.background = "#146c49";
      analysisTitle.textContent = `Low Risk Framing (${finalScore}% Verification Readiness)`;
      analysisSummary.textContent = "Calm, specific framing detected. Still verify the cited source directly.";
    }

    if (redFlags.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No obvious sensationalist triggers found in the text.";
      redFlagsList.appendChild(li);
    } else {
      redFlags.forEach((flag) => {
        const li = document.createElement("li");
        li.textContent = flag;
        redFlagsList.appendChild(li);
      });
    }
  }

  analyzeBtn.addEventListener("click", analyzeClaim);
  siftChecks.forEach((box) => box.addEventListener("change", () => {
    if (claimInput.value.trim()) analyzeClaim();
  }));

  chipBtns.forEach((chip) => {
    chip.addEventListener("click", () => {
      claimInput.value = chip.dataset.sample;
      analyzeClaim();
    });
  });

  // Spread Simulator
  function setHop(index) {
    const stage = hopStages[index];
    hopBtns.forEach((b, i) => b.classList.toggle("active", i === index));
    hopTag.textContent = stage.badgeText;
    hopTag.className = `verdict-badge ${stage.badgeClass}`;
    hopQuote.textContent = stage.quote;
    hopNote.textContent = stage.note;
  }

  hopBtns.forEach((btn) => {
    btn.addEventListener("click", () => setHop(Number(btn.dataset.hop)));
  });

  // Tip Submission Form
  submitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("newClaimTitle").value.trim();
    const platform = document.getElementById("newClaimPlatform").value;
    const source = document.getElementById("newClaimSource").value.trim() || "User submission";
    const details = document.getElementById("newClaimDetails").value.trim();

    if (!title || !details) return;

    claims.unshift({
      id: Date.now(),
      title,
      verdict: "unverified",
      platform,
      date: "Just now",
      excerpt: details,
      summary: "Submitted via the prototype tip line. Awaiting primary source verification.",
      trail: [
        `Logged from ${platform} (${source}).`,
        "Pending cross-check against official bulletins and original context."
      ]
    });

    activeFilter = "all";
    filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.filter === "all"));
    renderClaims();
    submitForm.reset();
    showToast("Claim added to the Rumour Feed as Unverified!");
  });

  // Initialize view
  renderClaims();
  setHop(0);
});

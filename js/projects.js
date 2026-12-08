/**
 * Projects Data & Interactive Case-Study Modal Module
 */
const PROJECTS_DATA = [
  {
    id: "cfpb-complaints",
    number: "01",
    title:
      "Consumer Financial Protection Bureau (CFPB): Financial Consumer Complaints Analytics",
    category: "Data Analytics",
    summary:
      "An end-to-end data analytics project using Microsoft Excel to analyze Bank of America’s consumer complaints from 2017 to 2023. The project aims to identify complaint trends, understand recurring financial product issues, evaluate company response patterns, and provide actionable recommendations to improve customer experience and operational performance.",
    technologies: [
      "Excel",
      "Data Analytics",
      "Pivot Tables",
      "Statistical Profiling",
    ],
    githubUrl:
      "https://github.com/muchammadwr/consumer-financial-protection-bureau",
    liveUrl:
      "https://muchammadwr.github.io/consumer-financial-protection-bureau/",
    image:
      "https://raw.githubusercontent.com/muchammadwr/consumer-financial-protection-bureau/main/images/dashboard.png",
    visualType: "trend",
  },
  {
    id: "nrg-financial-analytics",
    number: "02",
    title: "Nordic Retail Group: Finance Analytics",
    category: "Financial Analytics",
    summary:
      "This project analyzes the financial performance of Nordic Retail Group to identify why strong revenue does not translate into profitability. By examining cost structures, operational efficiency, and scenario risks, the analysis uncovers structural inefficiencies and provides actionable recommendations to improve cost management and achieve sustainable profitability.",
    technologies: ["Python", "DuckDB", "SQL", "Financial Analytics"],
    githubUrl:
      "https://github.com/muchammadwr/nordic-retail-group-finance-analytics",
    liveUrl:
      "https://muchammadwr.github.io/nordic-retail-group-finance-analytics/",
    image:
      "https://raw.githubusercontent.com/muchammadwr/nordic-retail-group-finance-analytics/main/images/p%26l.png",
    visualType: "bars",
  },
  {
    id: "indonesian-supermarket-bi",
    number: "03",
    title: "Indonesian Supermarket Business Analytics",
    category: "Business Intelligence",
    summary:
      "End-to-end retail sales performance and product assortment dashboard designed in Google Sheets and Looker Studio for regional store decision-making.",
    technologies: [
      "Google Sheets",
      "Looker Studio",
      "Business Intelligence",
      "KPI Design",
    ],
    githubUrl:
      "https://github.com/muchammadwr/indonesian-supermarket-business-sales-analysis",
    liveUrl:
      "https://muchammadwr.github.io/indonesian-supermarket-business-sales-analysis/",
    image:
      "https://raw.githubusercontent.com/muchammadwr/indonesian-supermarket-business-sales-analysis/main/images/dashboard.png",
    visualType: "dashboard",
  },
  {
    id: "bike-sharing-demand",
    number: "04",
    title: "Financial Performance Analysis – PT Nusantara Retail Indonesia",
    category: "Forecasting",
    summary:
      "Temporal demand exploration and interactive Streamlit web application analyzing hourly, seasonal, and weather-driven urban bike rental patterns.",
    technologies: ["Python", "Pandas", "Streamlit", "EDA", "Forecasting"],
    githubUrl: "https://github.com/muchammadwr",
    liveUrl: "",
    image: "assets/images/projects/bike-sharing-demand.png",
    visualType: "timeseries",
  },
  {
    id: "customer-segmentation",
    number: "05",
    title: "Customer Segmentation",
    category: "Machine Learning",
    summary:
      "Unsupervised K-Means clustering pipeline transforming customer behavioral and RFM metrics into distinct, actionable marketing personas.",
    technologies: ["Python", "Scikit-learn", "K-Means", "Clustering", "Pandas"],
    githubUrl: "https://github.com/muchammadwr",
    liveUrl: "",
    image: "assets/images/projects/customer-segmentation.png",
    visualType: "clusters",
  },
];

function generateProjectSvg(type, title) {
  const visuals = {
    trend: `
      <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} analytical chart preview">
        <rect width="640" height="400" fill="var(--surface-subtle)"/>
        <g stroke="var(--border)" stroke-width="1">
          <line x1="60" y1="70" x2="580" y2="70"/><line x1="60" y1="145" x2="580" y2="145"/>
          <line x1="60" y1="220" x2="580" y2="220"/><line x1="60" y1="295" x2="580" y2="295"/>
        </g>
        <path d="M60 270 L145 235 L230 248 L315 170 L400 185 L485 112 L580 92 L580 320 L60 320 Z" fill="var(--primary)" opacity="0.12"/>
        <polyline fill="none" stroke="var(--primary)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="60,270 145,235 230,248 315,170 400,185 485,112 580,92"/>
        <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="6 6" points="60,290 145,275 230,260 315,240 400,215 485,190 580,165"/>
        <g fill="var(--surface)" stroke="var(--primary)" stroke-width="3">
          <circle cx="145" cy="235" r="5"/><circle cx="315" cy="170" r="5"/><circle cx="485" cy="112" r="5"/><circle cx="580" cy="92" r="5"/>
        </g>
        <text x="60" y="42" fill="var(--text-secondary)" font-family="monospace" font-size="12">CFPB // COMPLAINT VOLUME &amp; RESOLUTION TREND</text>
      </svg>`,
    bars: `
      <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} financial scenario chart preview">
        <rect width="640" height="400" fill="var(--surface-subtle)"/>
        <g stroke="var(--border)" stroke-width="1">
          <line x1="60" y1="90" x2="580" y2="90"/><line x1="60" y1="170" x2="580" y2="170"/>
          <line x1="60" y1="250" x2="580" y2="250"/><line x1="60" y1="320" x2="580" y2="320"/>
        </g>
        <rect x="95" y="140" width="44" height="180" rx="4" fill="var(--primary)"/>
        <rect x="147" y="185" width="44" height="135" rx="4" fill="var(--accent)"/>
        <rect x="245" y="110" width="44" height="210" rx="4" fill="var(--primary)"/>
        <rect x="297" y="160" width="44" height="160" rx="4" fill="var(--accent)"/>
        <rect x="395" y="95" width="44" height="225" rx="4" fill="var(--primary)"/>
        <rect x="447" y="145" width="44" height="175" rx="4" fill="var(--accent)"/>
        <text x="60" y="42" fill="var(--text-secondary)" font-family="monospace" font-size="12">DUCKDB // REVENUE VS. OPERATING MARGIN SCENARIOS</text>
      </svg>`,
    dashboard: `
      <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} BI dashboard preview">
        <rect width="640" height="400" fill="var(--surface-subtle)"/>
        <rect x="48" y="64" width="165" height="76" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <rect x="237" y="64" width="165" height="76" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <rect x="426" y="64" width="165" height="76" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <rect x="66" y="84" width="60" height="10" rx="3" fill="var(--primary)"/>
        <rect x="66" y="104" width="105" height="16" rx="3" fill="var(--deep-navy)" opacity="0.8"/>
        <rect x="255" y="84" width="60" height="10" rx="3" fill="var(--accent)"/>
        <rect x="255" y="104" width="95" height="16" rx="3" fill="var(--deep-navy)" opacity="0.8"/>
        <rect x="444" y="84" width="60" height="10" rx="3" fill="var(--primary)"/>
        <rect x="444" y="104" width="110" height="16" rx="3" fill="var(--deep-navy)" opacity="0.8"/>
        <rect x="48" y="160" width="335" height="190" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <rect x="403" y="160" width="188" height="190" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <circle cx="497" cy="255" r="54" fill="none" stroke="var(--primary)" stroke-width="18" stroke-dasharray="210 340"/>
        <circle cx="497" cy="255" r="54" fill="none" stroke="var(--accent)" stroke-width="18" stroke-dasharray="110 340" stroke-dashoffset="-215"/>
        <polyline fill="none" stroke="var(--primary)" stroke-width="3" points="74,305 130,275 186,285 242,230 298,242 354,195"/>
        <text x="48" y="42" fill="var(--text-secondary)" font-family="monospace" font-size="12">LOOKER STUDIO // RETAIL KPI &amp; CATEGORY MIX</text>
      </svg>`,
    timeseries: `
      <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} hourly demand pattern preview">
        <rect width="640" height="400" fill="var(--surface-subtle)"/>
        <g stroke="var(--border)" stroke-width="1">
          <line x1="60" y1="90" x2="580" y2="90"/><line x1="60" y1="170" x2="580" y2="170"/>
          <line x1="60" y1="250" x2="580" y2="250"/><line x1="60" y1="320" x2="580" y2="320"/>
        </g>
        <path d="M60 300 Q 120 295, 165 135 T 270 220 T 410 115 T 580 280" fill="none" stroke="var(--primary)" stroke-width="3.5"/>
        <path d="M60 305 Q 150 285, 240 215 T 360 175 T 580 295" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
        <text x="60" y="42" fill="var(--text-secondary)" font-family="monospace" font-size="12">STREAMLIT // BIMODAL COMMUTER &amp; WEATHER DEMAND</text>
      </svg>`,
    clusters: `
      <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} K-Means clustering preview">
        <rect width="640" height="400" fill="var(--surface-subtle)"/>
        <line x1="70" y1="330" x2="580" y2="330" stroke="var(--border)" stroke-width="1.5"/>
        <line x1="70" y1="65" x2="70" y2="330" stroke="var(--border)" stroke-width="1.5"/>
        <g fill="var(--primary)" opacity="0.8">
          <circle cx="165" cy="255" r="7"/><circle cx="185" cy="272" r="6"/><circle cx="148" cy="275" r="8"/><circle cx="195" cy="245" r="6"/><circle cx="172" cy="235" r="7"/>
        </g>
        <g fill="var(--accent)" opacity="0.85">
          <circle cx="320" cy="185" r="7"/><circle cx="342" cy="198" r="8"/><circle cx="305" cy="208" r="6"/><circle cx="350" cy="172" r="7"/><circle cx="326" cy="162" r="6"/>
        </g>
        <g fill="var(--secondary)" opacity="0.9">
          <circle cx="475" cy="115" r="8"/><circle cx="498" cy="128" r="7"/><circle cx="460" cy="135" r="7"/><circle cx="510" cy="105" r="6"/><circle cx="485" cy="95" r="8"/>
        </g>
        <text x="70" y="42" fill="var(--text-secondary)" font-family="monospace" font-size="12">SCIKIT-LEARN // K-MEANS RFM CUSTOMER CLUSTERS</text>
      </svg>`,
  };
  return visuals[type] || visuals.trend;
}

function renderProjectVisual(project) {
  if (project.image) {
    return `
      <img
        src="${project.image}"
        alt="${project.title} preview"
        loading="lazy"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
      />
      <div class="project-svg-fallback" style="display: none; width: 100%; height: 100%;">
        ${generateProjectSvg(project.visualType, project.title)}
      </div>
    `;
  }
  return generateProjectSvg(project.visualType, project.title);
}

(function () {
  const container = document.getElementById("projects-container");
  const modal = document.getElementById("project-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalMeta = document.getElementById("modal-meta");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  let lastFocusedElement = null;

  function renderProjects() {
    if (!container) return;

    container.innerHTML = PROJECTS_DATA.map(
      (project) => `
        <article class="project-card" data-project-id="${project.id}">
          <div class="project-media" role="button" tabindex="0" data-open-modal="${project.id}" aria-label="View details for ${project.title}">
            ${renderProjectVisual(project)}
          </div>
          <div class="project-body">
            <h3 class="project-title">
              <button type="button" class="project-title-btn" data-open-modal="${project.id}">
                ${project.title}
              </button>
            </h3>
            <p class="project-desc">${project.summary}</p>
            <div class="project-links">
              <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="project-link">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                </svg>
                <span>GitHub Repository</span>
              </a>
              ${
                project.liveUrl
                  ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="project-link project-link-live">
                      <span>Live</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                      </svg>
                    </a>`
                  : ""
              }
            </div>
          </div>
        </article>
      `,
    ).join("");
  }

  function openProjectModal(projectId) {
    const project = PROJECTS_DATA.find((item) => item.id === projectId);
    if (!project || !modal) return;

    lastFocusedElement = document.activeElement;
    modalMeta.textContent = `PROJECT ${project.number} // ${project.category.toUpperCase()}`;
    modalTitle.textContent = project.title;

    modalBody.innerHTML = `
      <div class="modal-hero-visual">
        ${renderProjectVisual(project)}
      </div>

      <div class="modal-block modal-block-full">
        <h3>PROJECT SUMMARY</h3>
        <p>${project.summary}</p>
        <div class="project-tags" style="margin-top: 16px;">
          ${project.technologies.map((tech) => `<span class="tech-tag mono">${tech}</span>`).join("")}
        </div>
      </div>

      <div class="modal-footer-links">
        <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
          </svg>
          <span>GitHub Repository</span>
        </a>
        ${
          project.liveUrl
            ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
                <span>Live Page</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </a>`
            : ""
        }
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  if (container) {
    container.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-modal]");
      if (trigger) {
        openProjectModal(trigger.getAttribute("data-open-modal"));
      }
    });

    container.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        const trigger = event.target.closest("[data-open-modal]");
        if (trigger && trigger.tagName !== "BUTTON") {
          event.preventDefault();
          openProjectModal(trigger.getAttribute("data-open-modal"));
        }
      }
    });
  }

  if (modalClose) {
    modalClose.addEventListener("click", closeProjectModal);
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeProjectModal();
    }
  });

  renderProjects();
})();

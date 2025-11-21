const API_BASE_URL = "http://localhost:8080";

const tabs = document.querySelectorAll(".tab-button");
const panels = document.querySelectorAll(".panel");
const softSkillForm = document.querySelector("#soft-skill-form");
const hardSkillForm = document.querySelector("#hard-skill-form");
const softSkillsListEl = document.querySelector("#soft-skills-list");
const hardSkillsListEl = document.querySelector("#hard-skills-list");
const generateRecommendationsBtn = document.querySelector("#generate-recommendations-btn");
const coursesListEl = document.querySelector("#courses-list");
const myCoursesListEl = document.querySelector("#my-courses-list");
const careerGoalSelect = document.querySelector("#career-goal");
const recommendationSubtitle = document.querySelector("#recommendation-subtitle");
const logoutButton = document.querySelector("#logout-button");

const softSkills = [];
const hardSkills = [];

const courseDatabase = {
  "Communication": [
    { name: "Effective Communication for Leaders", hours: 20, description: "Master the art of clear and impactful communication in professional settings.", weight: 95 },
    { name: "Public Speaking Mastery", hours: 15, description: "Develop confidence and skills for engaging public presentations.", weight: 90 },
    { name: "Business Writing Essentials", hours: 12, description: "Learn to write professional emails, reports, and proposals.", weight: 85 }
  ],
  "Leadership": [
    { name: "Strategic Leadership Development", hours: 30, description: "Build essential leadership skills for managing teams and driving results.", weight: 95 },
    { name: "Emotional Intelligence for Leaders", hours: 18, description: "Enhance your ability to lead with empathy and self-awareness.", weight: 92 },
    { name: "Agile Team Management", hours: 22, description: "Lead high-performing teams using agile methodologies.", weight: 88 }
  ],
  "Teamwork": [
    { name: "Collaborative Problem Solving", hours: 16, description: "Work effectively with diverse teams to solve complex challenges.", weight: 90 },
    { name: "Cross-Functional Team Dynamics", hours: 14, description: "Navigate and excel in cross-departmental collaboration.", weight: 87 },
    { name: "Remote Team Collaboration", hours: 10, description: "Master tools and techniques for distributed team success.", weight: 85 }
  ],
  "Problem Solving": [
    { name: "Design Thinking Fundamentals", hours: 24, description: "Apply human-centered design to solve business problems.", weight: 93 },
    { name: "Critical Thinking & Analysis", hours: 18, description: "Develop systematic approaches to complex problem-solving.", weight: 90 },
    { name: "Data-Driven Decision Making", hours: 20, description: "Use data analytics to inform strategic decisions.", weight: 88 }
  ],
  "JavaScript": [
    { name: "Advanced JavaScript Patterns", hours: 40, description: "Master modern JavaScript design patterns and best practices.", weight: 95 },
    { name: "React & Redux Complete Guide", hours: 50, description: "Build scalable web applications with React ecosystem.", weight: 92 },
    { name: "Node.js Backend Development", hours: 45, description: "Create robust server-side applications with Node.js.", weight: 90 }
  ],
  "Python": [
    { name: "Python for Data Science", hours: 60, description: "Learn Python libraries for data analysis and visualization.", weight: 95 },
    { name: "Machine Learning with Python", hours: 70, description: "Build and deploy ML models using scikit-learn and TensorFlow.", weight: 93 },
    { name: "Python Web Development with Django", hours: 50, description: "Create full-stack web applications with Django framework.", weight: 88 }
  ],
  "React": [
    { name: "React Hooks Deep Dive", hours: 35, description: "Master React Hooks and modern component patterns.", weight: 94 },
    { name: "Next.js for Production", hours: 40, description: "Build production-ready applications with Next.js framework.", weight: 91 }
  ],
  "default": [
    { name: "Career Development Fundamentals", hours: 15, description: "Build a strong foundation for your professional journey.", weight: 80 },
    { name: "Digital Literacy Essentials", hours: 12, description: "Master essential digital tools for modern workplace.", weight: 78 },
    { name: "Professional Networking Skills", hours: 10, description: "Expand your network and build meaningful connections.", weight: 75 }
  ]
};

function togglePanel(target) {
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === target);
  });
  tabs.forEach((tab) => {
    if (tab.dataset.target) {
      tab.classList.toggle("active", tab.dataset.target === target);
    }
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    if (tab.dataset.target) {
      togglePanel(tab.dataset.target);
      // Atualiza URL sem recarregar
      history.replaceState(null, "", `#${tab.dataset.target}`);
    } else if (tab.href) {
      // Caso seja um link externo, mantém comportamento normal
      window.location.href = tab.href;
    }
  });
});

function initPanelFromHash() {
  const hash = window.location.hash.replace("#", "");
  if (hash) {
    const panelExists = Array.from(panels).some((p) => p.id === hash);
    if (panelExists) {
      togglePanel(hash);
      return;
    }
  }
  panels[0]?.classList.add("active");
  tabs[0]?.classList.add("active");
}

window.addEventListener("DOMContentLoaded", initPanelFromHash);

generateRecommendationsBtn?.addEventListener("click", () => {
  if (softSkills.length === 0 && hardSkills.length === 0) {
    alert("Please add at least one skill before generating recommendations.");
    return;
  }

  const careerGoal = careerGoalSelect?.value || "";
  const recommendations = getRecommendedCourses(softSkills, hardSkills, careerGoal);

  const skillsSummary = [
    ...softSkills.map((s) => `${s} (soft)`),
    ...hardSkills.map((s) => `${s} (hard)`),
  ].join(", ");

  recommendationSubtitle.textContent = `Based on: ${skillsSummary}${careerGoal ? ` → ${careerGoal}` : ""}`;

  renderCourses(recommendations, coursesListEl, true);

  togglePanel("recommendations-panel");

  history.replaceState(null, "", "#recommendations-panel");

  setTimeout(() => {
    document.querySelector("#recommendations-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
});


function renderSkillsList(skills, container, type) {
  if (!container) return;

  if (skills.length === 0) {
    container.innerHTML = `<div class="empty-state">No ${type} skills added yet.</div>`;
    return;
  }

  container.innerHTML = skills
    .map((skill, index) => {
      const safeSkill = skill.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return `
        <div class="skill-item">
          <span>${safeSkill}</span>
          <button data-remove="${type}" data-index="${index}">✕</button>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(`[data-remove="${type}"]`).forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt(e.target.dataset.index);
      if (type === "soft") {
        softSkills.splice(index, 1);
        renderSkillsList(softSkills, softSkillsListEl, "soft");
      } else {
        hardSkills.splice(index, 1);
        renderSkillsList(hardSkills, hardSkillsListEl, "hard");
      }
    });
  });
}

softSkillForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(softSkillForm);
  const skill = formData.get("softSkill");

  if (skill && !softSkills.includes(skill)) {
    softSkills.push(skill);
    renderSkillsList(softSkills, softSkillsListEl, "soft");
    softSkillForm.reset();
  }
});

hardSkillForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(hardSkillForm);
  const skill = formData.get("hardSkill");

  if (skill && !hardSkills.includes(skill)) {
    hardSkills.push(skill);
    renderSkillsList(hardSkills, hardSkillsListEl, "hard");
    hardSkillForm.reset();
  }
});

function calculateAIWeight(softSkills, hardSkills, careerGoal) {
  let baseWeight = 70;

  if (softSkills.length > 0) baseWeight += 10 + (softSkills.length * 2);
  if (hardSkills.length > 0) baseWeight += 10 + (hardSkills.length * 2);
  if (careerGoal) baseWeight += 5;

  return Math.min(baseWeight, 100);
}

function getRecommendedCourses(softSkills, hardSkills, careerGoal) {
  let recommendations = [];

  softSkills.forEach((skill) => {
    if (courseDatabase[skill]) {
      recommendations = [...recommendations, ...courseDatabase[skill]];
    }
  });

  hardSkills.forEach((skill) => {
    if (courseDatabase[skill]) {
      recommendations = [...recommendations, ...courseDatabase[skill]];
    }
  });

  if (recommendations.length === 0) {
    recommendations = [...courseDatabase.default];
  }

  const aiWeight = calculateAIWeight(softSkills, hardSkills, careerGoal);
  recommendations = recommendations.map((course) => ({
    ...course,
    aiWeight: Math.min(course.weight + (aiWeight - 70), 100),
  }));

  return recommendations.sort((a, b) => b.aiWeight - a.aiWeight).slice(0, 8);
}

function renderCourseCard(course, isRecommendation = true) {
  const safeName = course.name.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeDesc = (course.description || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  return `
    <article class="course-card" data-course-name="${safeName}">
      <div class="course-card-header">
        <div>
          <h3>${safeName}</h3>
        </div>
        ${isRecommendation ? '<span class="course-badge ai-recommended">AI Recommended</span>' : '<span class="course-badge">Saved</span>'}
      </div>
      
      <p class="course-description">${safeDesc}</p>
      
      ${isRecommendation ? `
        <div class="ai-weight-indicator">
          <span>Match Score:</span>
          <div class="weight-bar">
            <div class="weight-fill" style="width: ${course.aiWeight}%"></div>
          </div>
          <strong>${course.aiWeight}%</strong>
        </div>
      ` : ''}
      
      <div class="course-meta">
        <div class="course-meta-item">
          <span>⏱</span>
          <strong>${course.hours}h</strong>
        </div>
      </div>
      
      <div class="course-actions">
        ${isRecommendation
      ? `<button class="primary-button" data-save-course="${safeName}">Save to My Courses</button>`
      : `<button class="ghost-button" data-remove-course="${safeName}">Remove</button>`
    }
      </div>
    </article>
  `;
}

function renderCourses(courses, container, isRecommendation = true) {
  if (!container) return;

  if (courses.length === 0) {
    container.innerHTML = `<div class="empty-state-courses">${isRecommendation
        ? "Add skills and click 'Generate AI Course Recommendations' to see personalized suggestions"
        : "No saved courses yet. Save recommendations to start building your learning path."
      }</div>`;
    return;
  }

  container.innerHTML = courses.map((course) => renderCourseCard(course, isRecommendation)).join("");

  if (isRecommendation) {
    container.querySelectorAll("[data-save-course]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const courseName = e.target.dataset.saveCourse;
        const course = courses.find((c) => c.name === courseName);
        if (course) await saveCourseToBackend(course);
      });
    });
  } else {
    container.querySelectorAll("[data-remove-course]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const courseName = e.target.dataset.removeCourse;
        await removeCourseFromBackend(courseName);
      });
    });
  }
}

async function saveCourseToBackend(course) {
  const userId = sessionStorage.getItem("userId");
  if (!userId) {
    alert("Please log in to save courses.");
    window.location.href = "./login.html";
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/cursos/cadastrar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: parseInt(userId),
        name: course.name,
        hours: course.hours,
        description: course.description,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to save course");
    }

    await loadMyCourses();
    alert(`"${course.name}" saved successfully!`);
  } catch (error) {
    if (error.message.includes("Failed to fetch")) {
      alert("Cannot connect to server. Course saved locally only.");
    } else {
      alert("Error saving course: " + error.message);
    }
  }
}

async function loadMyCourses() {
  const userId = sessionStorage.getItem("userId");
  if (!userId) return;

  try {
    const response = await fetch(`${API_BASE_URL}/cursos/usuarios/${userId}`);

    if (!response.ok) {
      throw new Error("Failed to load courses");
    }

    const courses = await response.json();
    renderCourses(courses, myCoursesListEl, false);
  } catch (error) {
    console.error("Error loading courses:", error);
    renderCourses([], myCoursesListEl, false);
  }
}

async function removeCourseFromBackend(courseName) {
  const userId = sessionStorage.getItem("userId");
  if (!userId) return;

  try {
    const response = await fetch(`${API_BASE_URL}/cursos/usuarios/${userId}`);
    const courses = await response.json();
    const course = courses.find((c) => c.name === courseName);

    if (!course) return;

    const deleteResponse = await fetch(`${API_BASE_URL}/cursos/${course.id}`, {
      method: "DELETE",
    });

    if (!deleteResponse.ok) {
      throw new Error("Failed to delete course");
    }

    await loadMyCourses();
  } catch (error) {
    alert("Error removing course: " + error.message);
  }
}

generateRecommendationsBtn?.addEventListener("click", () => {
  if (softSkills.length === 0 && hardSkills.length === 0) {
    alert("Please add at least one skill before generating recommendations.");
    return;
  }

  const careerGoal = careerGoalSelect?.value || "";
  const recommendations = getRecommendedCourses(softSkills, hardSkills, careerGoal);

  const skillsSummary = [
    ...softSkills.map(s => `${s} (soft)`),
    ...hardSkills.map(s => `${s} (hard)`)
  ].join(", ");

  recommendationSubtitle.textContent = `Based on: ${skillsSummary}${careerGoal ? ` → ${careerGoal}` : ''}`;

  renderCourses(recommendations, coursesListEl, true);

  togglePanel("recommendations-panel");

  setTimeout(() => {
    document.querySelector("#recommendations-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
});

careerGoalSelect?.addEventListener("change", () => {
  if (softSkills.length > 0 || hardSkills.length > 0) {
    const careerGoal = careerGoalSelect.value;
    const recommendations = getRecommendedCourses(softSkills, hardSkills, careerGoal);
    renderCourses(recommendations, coursesListEl, true);

    const skillsSummary = [
      ...softSkills.map(s => `${s} (soft)`),
      ...hardSkills.map(s => `${s} (hard)`)
    ].join(", ");

    recommendationSubtitle.textContent = `Based on: ${skillsSummary}${careerGoal ? ` → ${careerGoal}` : ''}`;
  }
});

logoutButton?.addEventListener("click", () => {
  sessionStorage.removeItem("user");
  sessionStorage.removeItem("userId");
  window.location.href = "./login.html";
});

function bootstrap() {
  const userId = sessionStorage.getItem("userId");
  if (!userId) {
    window.location.href = "./login.html";
    return;
  }

  renderSkillsList(softSkills, softSkillsListEl, "soft");
  renderSkillsList(hardSkills, hardSkillsListEl, "hard");
  renderCourses([], coursesListEl, true);
  loadMyCourses();
}



bootstrap();

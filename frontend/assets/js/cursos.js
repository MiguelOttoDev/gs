const coursesGrid = document.getElementById("courses-grid");
const userId = sessionStorage.getItem("userId");
const API_BASE_URL = "http://localhost:8080";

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

function getEnrolledCourses() {
  const enrolled = localStorage.getItem("enrollments");
  return enrolled ? JSON.parse(enrolled) : [];
}

function saveEnrolledCourse(course) {
  const enrolled = getEnrolledCourses();
  if (!enrolled.some(c => c.name === course.name)) {
    enrolled.push(course);
    localStorage.setItem("enrollments", JSON.stringify(enrolled));
    alert(`Você se matriculou no curso: ${course.name}`);
    renderCourses(allCourses);
  } else {
    alert(`Você já está matriculado no curso: ${course.name}`);
  }
}

function isCourseEnrolled(course) {
  return getEnrolledCourses().some(c => c.name === course.name);
}

function createCourseCard(course, index) {
  const enrolled = isCourseEnrolled(course);
  return `
    <div class="course-card" data-index="${index}">
      <div class="course-card-header">
        <h3>${course.name}</h3>
      </div>
      <p class="course-description">${course.description}</p>
      <div class="course-meta">⏱ <strong>${course.hours}h</strong></div>
      <div class="course-actions">
        <button class="primary-button" ${enrolled ? "disabled" : ""}>
          ${enrolled ? "Matriculado" : "Matricular"}
        </button>
      </div>
    </div>
  `;
}

function renderCourses(courses) {
  if (!courses || courses.length === 0) {
    coursesGrid.innerHTML = `<div class="empty-state-courses">Nenhum curso disponível.</div>`;
    return;
  }

  coursesGrid.innerHTML = courses.map((c, i) => createCourseCard(c, i)).join("");

  coursesGrid.querySelectorAll(".primary-button").forEach((btn, idx) => {
    if (!btn.disabled) {
      btn.addEventListener("click", () => saveEnrolledCourse(courses[idx]));
    }
  });
}


async function fetchBackendCourses() {
  if (!userId) return [];
  try {
    const response = await fetch(`${API_BASE_URL}/cursos/usuarios/${userId}`);
    if (!response.ok) throw new Error("Erro ao buscar cursos do servidor");
    const backendCourses = await response.json();

    return backendCourses.map(c => ({
      name: c.name,
      description: c.description,
      hours: c.hours,
      tags: c.tags || []
    }));
  } catch (error) {
    console.warn("Não foi possível carregar cursos do backend, usando apenas database local.", error);
    return [];
  }
}

let allCourses = [];
async function initCourses() {
  const backendCourses = await fetchBackendCourses();
  allCourses = Object.values(courseDatabase).flat().concat(backendCourses);
  renderCourses(allCourses);
}


initCourses();




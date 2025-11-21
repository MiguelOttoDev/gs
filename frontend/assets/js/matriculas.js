const enrollmentsList = document.getElementById('enrollments-list');
const emptyState = document.getElementById('empty-state');
const userIdMat = sessionStorage.getItem('userId');

function createEnrollmentCard(course) {
  const title = course.title || course.name || "Sem título";
  const description = course.description || course.desc || course.descricao || "Sem descrição disponível.";
  const duration = course.duration || course.hours || "N/A";
  const level = course.level || "";

  return `
    <div class="course-card">
      <div class="course-card-header">
        <h3>${title}</h3>
        <span class="course-badge ${level === "avancado" ? "ai-recommended" : ""}">
          ${level ? level.charAt(0).toUpperCase() + level.slice(1) : ""}
        </span>
      </div>
      <p class="course-description">${description}</p>
      <div class="course-meta">
        <div class="course-meta-item">
          ⏱ <strong>${duration}</strong>
        </div>
      </div>
      <div class="course-actions">
        ${(course.tags || []).map(tag => `<span class="tag">${tag}</span>`).join("")}
      </div>
    </div>
  `;
}

function renderEnrollments(courses, message = "Nenhuma matrícula encontrada") {
  if (!courses || courses.length === 0) {
    enrollmentsList.style.display = "none";
    emptyState.style.display = "flex";
    emptyState.querySelector('span').textContent = message;
    return;
  }

  emptyState.style.display = "none";
  enrollmentsList.style.display = "grid";

  enrollmentsList.innerHTML = courses.map(createEnrollmentCard).join('');
}

async function loadEnrollments() {
  if (!userIdMat) {
    renderEnrollments([], "Faça login para ver suas matrículas");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/matriculas/usuarios/${userIdMat}`);
    if (!response.ok) throw new Error("Falha ao carregar matrículas do backend");

    const courses = await response.json();
    localStorage.setItem('enrollments', JSON.stringify(courses));
    renderEnrollments(courses, "Nenhuma matrícula encontrada");
  } catch (error) {
    console.warn("Backend não disponível, carregando matrículas do localStorage:", error);
    const localCourses = JSON.parse(localStorage.getItem('enrollments')) || [];
    const message = localCourses.length === 0
      ? "Nenhuma matrícula encontrada"
      : "Exibindo matrículas salvas localmente";
    renderEnrollments(localCourses, message);
  }
}

document.getElementById('logout-button')?.addEventListener('click', () => {
  sessionStorage.removeItem('user');
  sessionStorage.removeItem('userId');
  window.location.href = './login.html';
});

loadEnrollments();
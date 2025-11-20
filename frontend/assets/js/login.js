const API_BASE_URL = "http://localhost:8080";

const loginForm = document.querySelector("#login-form");
const errorMessageEl = document.querySelector("#error-message");

function showError(message) {
  if (!errorMessageEl) return;
  errorMessageEl.textContent = message;
  errorMessageEl.classList.remove("hidden");
}

function hideError() {
  if (!errorMessageEl) return;
  errorMessageEl.classList.add("hidden");
}

async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/usuarios/logar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Login failed. Please check your credentials.");
    }

    const user = await response.json();
    return user;
  } catch (error) {
    if (error.message.includes("Failed to fetch")) {
      throw new Error("Cannot connect to server. Please ensure the backend is running on port 8080.");
    }
    throw error;
  }
}

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  const formData = new FormData(loginForm);
  const email = formData.get("email")?.trim();
  const password = formData.get("password");

  if (!email || !password) {
    showError("Please fill in all fields.");
    return;
  }

  const mockUser = {
    id: Date.now(),
    name: email.split("@")[0] || "Guest",
    email,
  };

  sessionStorage.setItem("user", JSON.stringify(mockUser));
  sessionStorage.setItem("userId", mockUser.id);

  window.location.href = "./dashboard.html";
});

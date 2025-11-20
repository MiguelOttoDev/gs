const API_BASE_URL = "http://localhost:8080";

const registerForm = document.querySelector("#register-form");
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

async function registerUser(name, email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/usuarios/cadastrar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Registration failed. Please try again.");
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

registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  const formData = new FormData(registerForm);
  const name = formData.get("name")?.trim();
  const email = formData.get("email")?.trim();
  const password = formData.get("password");

  if (!name || !email || !password) {
    showError("Please fill in all fields.");
    return;
  }

  if (password.length < 6) {
    showError("Password must be at least 6 characters long.");
    return;
  }

  try {
    const user = await registerUser(name, email, password);
    
    sessionStorage.setItem("user", JSON.stringify(user));
    sessionStorage.setItem("userId", user.id);
    
    window.location.href = "./dashboard.html";
  } catch (error) {
    showError(error.message || "An error occurred during registration. Please try again.");
  }
});

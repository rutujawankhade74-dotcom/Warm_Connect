
const API_URL = "http://localhost:5000/api/auth";

// ===== GET HTML ELEMENTS =====

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const authMessage = document.getElementById("authMessage");

// ===== SWITCH BETWEEN LOGIN AND REGISTER =====

function showLogin() {
    loginForm.style.display = "block";
    registerForm.style.display = "none";

    loginTab.classList.add("active");
    registerTab.classList.remove("active");

    authMessage.textContent = "";
}

function showRegister() {
    loginForm.style.display = "none";
    registerForm.style.display = "block";

    registerTab.classList.add("active");
    loginTab.classList.remove("active");

    authMessage.textContent = "";
}

loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);

// ===== REGISTER USER =====

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userData = {
        name: document.getElementById("registerName").value.trim(),
        email: document.getElementById("registerEmail").value.trim(),
        password: document.getElementById("registerPassword").value,
        role: document.getElementById("registerRole").value
    };

    if (!userData.name || !userData.email || !userData.password) {
        authMessage.textContent = "Please fill in all required fields.";
        return;
    }

    if (!["donor", "ngo"].includes(userData.role)) {
        authMessage.textContent = "Please select a valid account type.";
        return;
    }

    try {
        authMessage.textContent = "Creating your account...";

        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed.");
        }

        authMessage.textContent =
            "Registration successful! Please login.";

        registerForm.reset();
        showLogin();

    } catch (error) {
        authMessage.textContent = error.message;
    }
});

// ===== LOGIN USER =====

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const selectedRole = document.getElementById("loginRole").value;

    if (!email || !password) {
        authMessage.textContent = "Please enter your email and password.";
        return;
    }

    try {
        authMessage.textContent = "Logging in...";

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        if (data.user.role !== selectedRole) {
            throw new Error(
                `This account is registered as ${data.user.role}. Please select the correct role.`
            );
        }

        // Save login details
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        authMessage.textContent = "Login successful!";

        // Redirect according to user role
        if (data.user.role === "donor") {
            window.location.href = "donor_dashboard.html";
        } 
        else if (data.user.role === "ngo") {
            window.location.href = "ngo_dashboard.html";
        }
        else if (data.user.role === "admin") {
            window.location.href = "admin_dashboard.html";
        }

    } catch (error) {
        authMessage.textContent = error.message;
    }
});

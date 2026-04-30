function login() {
    fetch("http://127.0.0.1:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    })
        .then(res => res.json())
        .then(data => {
            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("role", data.role);
            window.location.href = "dashboard.html";
        })
        .catch(() => alert("Login Failed"));
}

function logout() {
    sessionStorage.clear();
    window.location.href = "login.html";
}

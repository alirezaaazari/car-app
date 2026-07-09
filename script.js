const hambergurMenu = document.querySelector(".hambergur-menu");
hambergurMenu.addEventListener("click",function () {
    document.body.classList.toggle("active")
});



const panelLinks = document.querySelectorAll(".mobile-menu-panel nav a");

panelLinks.forEach(function(link){
    link.addEventListener("click" , function(){
        document.body.classList.remove("active")
    });
});




// ===== SELECTORS =====
const modalOverlay = document.querySelector(".modal-overlay");
const modalClose = document.querySelector(".modal-close");
const modalTabs = document.querySelectorAll(".modal-tab");
const loginForm = document.getElementById("login-form");
const signinForm = document.getElementById("signin-form");
const forgotForm = document.getElementById("forgot-form");
const resetForm = document.getElementById("reset-form");
const userWelcome = document.querySelector(".user-actions");
const welcomeText = document.querySelector(".welcome-text");
const loginLinks = document.querySelector(".login-links");
const logoutBtn = document.querySelector(".logout-btn");

let resetEmail = null;


// ===== OPEN / CLOSE MODAL =====
function openModal(tab) {
    modalOverlay.classList.add("active");
    document.body.classList.add("modal-open");
    showForm("tabs");
    switchTab(tab);
}

function closeModal() {
    modalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");
    clearMessages();
    resetEmail = null;
}


// ===== SHOW / HIDE FORMS =====
function showForm(which) {
    const tabs = document.querySelector(".modal-tabs");
    const forms = [loginForm, signinForm, forgotForm, resetForm];

    forms.forEach(function(f) { f.classList.add("hidden"); });

    if (which === "tabs") {
        tabs.style.display = "flex";
    } else {
        tabs.style.display = "none";
    }

    if (which === "forgot") forgotForm.classList.remove("hidden");
    if (which === "reset") resetForm.classList.remove("hidden");
}


// ===== TAB SWITCH =====
function switchTab(tab) {
    showForm("tabs");
    modalTabs.forEach(function(t) { t.classList.remove("active"); });
    document.querySelector('[data-tab="' + tab + '"]').classList.add("active");

    if (tab === "login") {
        loginForm.classList.remove("hidden");
    } else {
        signinForm.classList.remove("hidden");
    }
    clearMessages();
}

modalTabs.forEach(function(tab) {
    tab.addEventListener("click", function() {
        switchTab(this.dataset.tab);
    });
});


// ===== MESSAGES =====
function showError(formEl, message) {
    clearMessages();
    const err = document.createElement("p");
    err.className = "modal-error";
    err.textContent = message;
    formEl.insertBefore(err, formEl.firstChild);
}

function showSuccess(formEl, message) {
    clearMessages();
    const msg = document.createElement("p");
    msg.className = "modal-success";
    msg.textContent = message;
    formEl.insertBefore(msg, formEl.firstChild);
}

function clearMessages() {
    document.querySelectorAll(".modal-error, .modal-success").forEach(function(el) { el.remove(); });
}


// ===== LOGGED IN STATE =====
function setLoggedIn(name) {
    document.body.classList.add("logged-in");
    welcomeText.textContent = "Welcome, " + name + "👋";
    document.querySelector(".mobile-welcome-text").textContent = "welcome," + name + "👋"
}

function checkLoggedIn() {
    const active = localStorage.getItem("activeUser");
    if ( !active ) return ;

    const welcomeEl = document.querySelector(".user-actions");

    if (!welcomeEl) {
        localStorage.removeItem("activeUser");
        return;
    }

    const user = JSON.parse(active);
    setLoggedIn(user.name);
}



// ===== LOGGED OUT STATE =====
logoutBtn.addEventListener("click",function(){
    localStorage.removeItem("activeUser");
    document.body.classList.remove("logged-in");
    welcomeText.textContent = "";
    document.querySelector(".mobile-welcome-text").textContent = "";
})




// ===== SIGN IN =====
signinForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const name = signinForm.querySelector('input[type="text"]').value.trim();
    const email = signinForm.querySelector('input[type="email"]').value.trim();
    const password = signinForm.querySelector('input[type="password"]').value;

    if (!name || !email || !password) {
        showError(signinForm, "Please fill in all fields.");
        return;
    }

    if (localStorage.getItem("user_" + email)) {
        showError(signinForm, "This email is already registered.");
        return;
    }

    const user = { name: name, email: email, password: password };
    localStorage.setItem("user_" + email, JSON.stringify(user));
    localStorage.setItem("activeUser", JSON.stringify(user));

    closeModal();
    setLoggedIn(name);
});


// ===== LOG IN =====
loginForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]').value.trim();
    const password = loginForm.querySelector('input[type="password"]').value;

    const stored = localStorage.getItem("user_" + email);
    if (!stored) {
        showError(loginForm, "No account found with this email.");
        return;
    }

    const user = JSON.parse(stored);
    if (user.password !== password) {
        showError(loginForm, "Incorrect password.");
        return;
    }

    localStorage.setItem("activeUser", JSON.stringify(user));
    closeModal();
    setLoggedIn(user.name);
});


// ===== FORGOT PASSWORD — step 1 =====
document.querySelector(".forgot-link").addEventListener("click", function(e) {
    e.preventDefault();
    clearMessages();
    showForm("forgot");
});

forgotForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const email = forgotForm.querySelector('input[type="email"]').value.trim();
    const stored = localStorage.getItem("user_" + email);

    if (!stored) {
        showError(forgotForm, "No account found with this email.");
        return;
    }

    resetEmail = email;
    showForm("reset");
});


// ===== RESET PASSWORD — step 2 =====
resetForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const inputs = resetForm.querySelectorAll('input[type="password"]');
    const newPass = inputs[0].value;
    const confirmPass = inputs[1].value;

    if (!newPass || !confirmPass) {
        showError(resetForm, "Please fill in both fields.");
        return;
    }

    if (newPass !== confirmPass) {
        showError(resetForm, "Passwords do not match.");
        return;
    }

    const user = JSON.parse(localStorage.getItem("user_" + resetEmail));
    user.password = newPass;
    localStorage.setItem("user_" + resetEmail, JSON.stringify(user));

    showSuccess(resetForm, "Password updated! You can now log in.");
    setTimeout(function() {
        switchTab("login");
    }, 1500);
});


// ===== BACK TO LOGIN =====
document.querySelector(".back-to-login").addEventListener("click", function(e) {
    e.preventDefault();
    switchTab("login");
});


// ===== TRIGGERS =====
document.querySelector(".login-links a:first-child").addEventListener("click", function(e) {
    e.preventDefault();
    openModal("login");
});

document.querySelector(".login-links a:last-child").addEventListener("click", function(e) {
    e.preventDefault();
    openModal("signin");
});

document.querySelector(".mobile-login-btn").addEventListener("click", function(e){
    e.preventDefault();
    document.body.classList.remove("active");
    openModal("login");
});

document.querySelector(".mobile-signin-btn").addEventListener("click",function(e){
    e.preventDefault();
    document.body.classList.remove("active");
    openModal("signin");
});


// ===== CLOSE TRIGGERS =====
modalOverlay.addEventListener("click", function(e) {
    if (e.target === modalOverlay) closeModal();
});

modalClose.addEventListener("click", closeModal);


// ===== CHECK ON PAGE LOAD =====
checkLoggedIn();


const mobileLogoutBtn = document.querySelector(".mobile-logout-btn");

mobileLogoutBtn.addEventListener("click", function(){
    localStorage.removeItem("activeUser");
    document.body.classList.remove("logged-in");
    welcomeText.textContent = "";
    document.body.classList.remove("active");
    document.querySelector(".mobile-welcome-text").textContent = ";"
});


// ===== CAR MODAL =====
const carModalOverlay = document.querySelector(".car-modal-overlay");
const carModalClose = document.querySelector(".car-modal-close");
const viewDetailsBtns = document.querySelectorAll(".car-card a");

viewDetailsBtns.forEach(function(btn) {
    btn.addEventListener("click", function(e) {
        e.preventDefault();

        const card = this.closest(".car-card");

        document.getElementById("car-modal-image").src = card.querySelector("img").src;
        document.getElementById("car-modal-name").textContent = card.dataset.name;
        document.getElementById("car-modal-price").textContent = card.dataset.price;
        document.getElementById("car-modal-engine").textContent = card.dataset.engine;
        document.getElementById("car-modal-power").textContent = card.dataset.power;
        document.getElementById("car-modal-speed").textContent = card.dataset.speed;
        document.getElementById("car-modal-description").textContent = card.dataset.description;

        carModalOverlay.classList.add("active");
        document.body.classList.add("modal-open");
    });
});

carModalClose.addEventListener("click", function() {
    carModalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");
});

carModalOverlay.addEventListener("click", function(e) {
    if (e.target === carModalOverlay) {
        carModalOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    }
});



// ===== STORY MODAL =====
const storyModalOverlay = document.querySelector(".story-modal-overlay");
const storyModalClose = document.querySelector(".story-modal-close");
const ourStoryBtn = document.querySelector(".about a");

ourStoryBtn.addEventListener("click", function(e) {
    e.preventDefault();
    storyModalOverlay.classList.add("active");
    document.body.classList.add("modal-open");
});

storyModalClose.addEventListener("click", function() {
    storyModalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");
});

storyModalOverlay.addEventListener("click", function(e) {
    if (e.target === storyModalOverlay) {
        storyModalOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    }
});
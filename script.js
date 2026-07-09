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
    if (!confirm("Are you sure you want to log out ?")) return;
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
    if (!confirm("Are you sure you want to log out ?")) return;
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



// ===== REVIEW SYSTEM =====
const addReviewBtn = document.querySelector(".add-review-btn");
const reviewModalOverlay = document.querySelector(".review-modal-overlay");
const reviewModalClose = document.querySelector(".review-modal-close");
const reviewForm = document.getElementById("review-form");
const stars = document.querySelectorAll(".star-selector .star");
let selectedRating = 0;

// ===== STAR SELECTOR =====
stars.forEach(function(star) {
    star.addEventListener("click", function() {
        selectedRating = parseInt(this.dataset.value);
        stars.forEach(function(s) {
            s.classList.toggle("active", parseInt(s.dataset.value) <= selectedRating);
        });
    });
});

// ===== OPEN MODAL =====
addReviewBtn.addEventListener("click", function() {
    const active = localStorage.getItem("activeUser");
    if (!active) {
        alert("Please log in to leave a review.");
        return;
    }
    reviewModalOverlay.classList.add("active");
    document.body.classList.add("modal-open");
});

// ===== CLOSE MODAL =====
reviewModalClose.addEventListener("click", function() {
    reviewModalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");
});

reviewModalOverlay.addEventListener("click", function(e) {
    if (e.target === reviewModalOverlay) {
        reviewModalOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    }
});

// ===== BUILD CARD HTML =====
function buildReviewCard(name, car, text, rating, initials, color) {
    const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
    return `
        <div class="testimonial-card">
            <div class="testimonial-quote">"</div>
            <p class="testimonial-text">${text}</p>
            <div class="testimonial-stars">${stars}</div>
            <div class="testimonial-footer">
                <div class="testimonial-avatar" style="background:${color};">${initials}</div>
                <div>
                    <span class="testimonial-name">${name}</span>
                    <span class="testimonial-role">Owner, ${car}</span>
                </div>
            </div>
        </div>
    `;
}

// ===== RANDOM AVATAR COLOR =====
function randomColor() {
    const colors = ["#ff4d4d", "#2d6cdf", "#1f8a4c", "#9b4dca", "#c2862e", "#0d7377"];
    return colors[Math.floor(Math.random() * colors.length)];
}

// ===== GET INITIALS =====
function getInitials(name) {
    return name.split(" ").map(function(w) { return w[0]; }).join("").toUpperCase().slice(0, 2);
}

// ===== SUBMIT REVIEW =====
reviewForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("activeUser"));
    const car = document.getElementById("review-car").value.trim();
    const text = document.getElementById("review-text").value.trim();

    if (!car || !text) {
        alert("Please fill in all fields.");
        return;
    }

    if (selectedRating === 0) {
        alert("Please select a rating.");
        return;
    }

    const name = user.name;
    const initials = getInitials(name);
    const color = randomColor();

    const cardHTML = buildReviewCard(name, car, text, selectedRating, initials, color);

    // Add to desktop grid
    document.querySelector(".testimonials-grid").insertAdjacentHTML("beforeend", cardHTML);

    // Add to mobile carousel
    const slide = document.createElement("div");
    slide.className = "carousel-slide";
    slide.innerHTML = cardHTML;
    document.querySelector(".carousel-slides").appendChild(slide);

    // Save to localStorage
    const reviews = JSON.parse(localStorage.getItem("userReviews") || "[]");
    reviews.push({ name, car, text, rating: selectedRating, initials, color });
    localStorage.setItem("userReviews", JSON.stringify(reviews));

    // Reset and close
    reviewForm.reset();
    selectedRating = 0;
    stars.forEach(function(s) { s.classList.remove("active"); });
    reviewModalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");
});




// ===== REVIEW PAGINATION =====
const REVIEWS_PER_PAGE = 3;
let visibleCount = 6;

function renderGrid() {
    const grid = document.querySelector(".testimonials-grid");
    const cards = grid.querySelectorAll(".testimonial-card");
    
    cards.forEach(function(card, index) {
        if (index < visibleCount) {
            card.classList.remove("hidden-card");
        } else {
            card.classList.add("hidden-card");
        }
    });

    const loadMoreBtn = document.querySelector(".load-more-btn");
    if (loadMoreBtn) {
        loadMoreBtn.style.display = cards.length > visibleCount ? "block" : "none";
    }
}

// ===== ADD LOAD MORE BUTTON =====
const loadMoreBtn = document.createElement("button");
loadMoreBtn.className = "load-more-btn";
loadMoreBtn.textContent = "Load More";
document.querySelector(".review-action").insertAdjacentElement("beforebegin", loadMoreBtn);

loadMoreBtn.addEventListener("click", function() {
    visibleCount += REVIEWS_PER_PAGE;
    renderGrid();
});

// ===== BUILD CARD HTML =====
function buildReviewCard(name, car, text, rating, initials, color) {
    const starsHTML = "★".repeat(rating) + "☆".repeat(5 - rating);
    return `
        <div class="testimonial-card">
            <div class="testimonial-quote">"</div>
            <p class="testimonial-text">${text}</p>
            <div class="testimonial-stars">${starsHTML}</div>
            <div class="testimonial-footer">
                <div class="testimonial-avatar" style="background:${color};">${initials}</div>
                <div>
                    <span class="testimonial-name">${name}</span>
                    <span class="testimonial-role">Owner, ${car}</span>
                </div>
            </div>
        </div>
    `;
}

// ===== RANDOM COLOR =====
function randomColor() {
    const colors = ["#ff4d4d", "#2d6cdf", "#1f8a4c", "#9b4dca", "#c2862e", "#0d7377"];
    return colors[Math.floor(Math.random() * colors.length)];
}

// ===== GET INITIALS =====
function getInitials(name) {
    return name.split(" ").map(function(w) { return w[0]; }).join("").toUpperCase().slice(0, 2);
}

// ===== LOAD SAVED REVIEWS =====
function loadSavedReviews() {
    const reviews = JSON.parse(localStorage.getItem("userReviews") || "[]");
    reviews.forEach(function(r) {
        const cardHTML = buildReviewCard(r.name, r.car, r.text, r.rating, r.initials, r.color);
        document.querySelector(".testimonials-grid").insertAdjacentHTML("beforeend", cardHTML);
        const slide = document.createElement("div");
        slide.className = "carousel-slide";
        slide.innerHTML = cardHTML;
        document.querySelector(".carousel-slides").appendChild(slide);
    });
    renderGrid();
}

// ===== SUBMIT REVIEW =====
reviewForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("activeUser"));
    const car = document.getElementById("review-car").value.trim();
    const text = document.getElementById("review-text").value.trim();

    if (!car || !text) {
        alert("Please fill in all fields.");
        return;
    }

    if (selectedRating === 0) {
        alert("Please select a rating.");
        return;
    }

    const name = user.name;
    const initials = getInitials(name);
    const color = randomColor();
    const cardHTML = buildReviewCard(name, car, text, selectedRating, initials, color);

    // Add to desktop grid
    document.querySelector(".testimonials-grid").insertAdjacentHTML("beforeend", cardHTML);

    // Add to mobile carousel
    const slide = document.createElement("div");
    slide.className = "carousel-slide";
    slide.innerHTML = cardHTML;
    document.querySelector(".carousel-slides").appendChild(slide);

    // Save to localStorage
    const reviews = JSON.parse(localStorage.getItem("userReviews") || "[]");
    reviews.push({ name, car, text, rating: selectedRating, initials, color });
    localStorage.setItem("userReviews", JSON.stringify(reviews));

    // Reset and close
    reviewForm.reset();
    selectedRating = 0;
    stars.forEach(function(s) { s.classList.remove("active"); });
    reviewModalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");

    renderGrid();
});

loadSavedReviews();
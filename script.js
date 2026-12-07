
/* =================================
   CEN - WEBSITE FUNCTIONALITY
================================= */

// DATA
let currentUser = JSON.parse(localStorage.getItem("cenUser") || "null");

let posts = JSON.parse(localStorage.getItem("cenPosts") || "[]");

let savedPosts = JSON.parse(localStorage.getItem("cenSaved") || "[]");

let notifications = JSON.parse(
    localStorage.getItem("cenNotifications") || "[]"
);

let currentFilter = "All";
let authMode = "login";


// SAVE DATA
function saveData() {
    localStorage.setItem("cenPosts", JSON.stringify(posts));
    localStorage.setItem("cenSaved", JSON.stringify(savedPosts));
    localStorage.setItem("cenNotifications", JSON.stringify(notifications));
}


// SAFE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// NAVIGATION
function showPage(pageId) {

    if (pageId === "profile" ||
        pageId === "create" ||
        pageId === "posts" ||
        pageId === "my-posts" ||
        pageId === "saved" ||
        pageId === "notifications" ||
        pageId === "messages" ||
        pageId === "settings") {

        if (!currentUser) {
            setAuthMode("login");
            pageId = "auth";
        }
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    if (pageId === "profile") renderProfile();
    if (pageId === "posts") renderAllPosts();
    if (pageId === "my-posts") renderMyPosts();
    if (pageId === "saved") renderSavedPosts();
    if (pageId === "notifications") renderNotifications();
    if (pageId === "settings") loadSettings();

    window.scrollTo({ top: 0, behavior: "smooth" });
}


// HEADER LOGIN / LOGOUT
function updateHeader() {
    const button = document.getElementById("authButton");

    if (currentUser) {
        button.textContent = "Logout";
    } else {
        button.textContent = "Login / Sign Up";
    }
}

function handleAuth() {
    if (currentUser) {
        logoutUser();
    } else {
        setAuthMode("login");
        showPage("auth");
    }
}


// AUTHENTICATION MODE
function setAuthMode(mode) {
    authMode = mode;

    const name = document.getElementById("authName");
    const loginTab = document.getElementById("loginTab");
    const signupTab = document.getElementById("signupTab");
    const submit = document.getElementById("authSubmit");
    const note = document.getElementById("authNote");

    name.hidden = mode === "login";
    name.required = mode === "signup";

    loginTab.classList.toggle("selected", mode === "login");
    signupTab.classList.toggle("selected", mode === "signup");

    submit.textContent = mode === "login" ? "Login" : "Create Account";

    note.textContent = mode === "login"
        ? "Don't have an account? Select Sign Up."
        : "Already have an account? Select Login.";
}


// LOGIN / SIGN UP DEMO
function authenticate(event) {
    event.preventDefault();

    const email = document.getElementById("authEmail").value
        .trim().toLowerCase();

    const password = document.getElementById("authPassword").value;

    const name = document.getElementById("authName").value.trim();

    if (password.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    let accounts = JSON.parse(
        localStorage.getItem("cenAccounts") || "[]"
    );

    if (authMode === "signup") {

        if (!name) {
            alert("Please enter your name.");
            return;
        }

        if (accounts.some(account => account.email === email)) {
            alert("This email is already registered. Please login.");
            return;
        }

        // Demo account only.
        // Never store real passwords in frontend localStorage.
        const account = {
            name: name,
            email: email
        };

        accounts.push(account);
        localStorage.setItem("cenAccounts", JSON.stringify(accounts));

        currentUser = {
            name: name,
            email: email,
            bio: "Welcome to my community profile!"
        };

    } else {

        const account = accounts.find(account =>
            account.email === email
        );

        if (!account) {
            alert("Account not found. Please sign up first.");
            return;
        }

        // This is a frontend demonstration, not secure login.
        currentUser = {
            name: account.name,
            email: account.email,
            bio: "Welcome to my community profile!"
        };
    }

    localStorage.setItem("cenUser", JSON.stringify(currentUser));

    updateHeader();

    document.getElementById("authForm").reset();

    alert("Welcome to Community Exchange & Needs!");

    showPage("about");
}


// LOGOUT
function logoutUser() {
    if (!currentUser) return;

    localStorage.removeItem("cenUser");

    currentUser = null;

    updateHeader();

    alert("You have logged out.");

    showPage("home");
}

let selectedPostImage = "";

function previewPostImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById("imagePreview");

    selectedPostImage = "";
    preview.hidden = true;

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
        alert("Please select a JPG, PNG or WEBP image.");
        event.target.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image must be smaller than 2 MB.");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        const image = new Image();

        image.onload = function() {
            const canvas = document.createElement("canvas");
            const maxWidth = 900;

            const scale = Math.min(1, maxWidth / image.width);

            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            const context = canvas.getContext("2d");

            context.drawImage(
                image, 0, 0, canvas.width, canvas.height
            );

            selectedPostImage = canvas.toDataURL("image/jpeg", 0.75);

            preview.src = selectedPostImage;
            preview.hidden = false;
        };

        image.onerror = function() {
            alert("Unable to load this image.");
        };

        image.src = e.target.result;
    };

    reader.readAsDataURL(file);
}


// CREATE POST

function createPost(event) {
    event.preventDefault();

    if (!currentUser) {
        showPage("auth");
        return;
    }

    const title = document.getElementById("postTitle").value.trim();
    const category = document.getElementById("postCategory").value;
    const description = document.getElementById("postDescription").value.trim();
    const location = document.getElementById("postLocation").value.trim();

    const post = {
        id: Date.now().toString(),
        title: title,
        category: category,
        description: description,
        location: location,
        image: selectedPostImage,
        owner: currentUser.email,
        ownerName: currentUser.name,
        date: new Date().toLocaleDateString()
    };

    posts.unshift(post);

    notifications.unshift({
        id: Date.now().toString(),
        message: "Your post '" + title + "' was published.",
        read: false
    });

    saveData();

    document.getElementById("postForm").reset();
    document.getElementById("imagePreview").hidden = true;

    selectedPostImage = "";

    alert("Your post has been published!");

    showPage("my-posts");
}


// CREATE POST CARD
function createPostCard(post) {
    const isSaved = savedPosts.includes(post.id);

    return `
        <article class="listing-card">
        ${post.image ? `
    <img class="listing-image"
         src="${post.image}"
         alt="${escapeHTML(post.title)}">
` : ""}
            <div class="listing-content">
                <span class="tag">${escapeHTML(post.category)}</span>

                <h3>${escapeHTML(post.title)}</h3>

                <p>${escapeHTML(post.description)}</p>

                <div class="listing-meta">
                    👤 ${escapeHTML(post.ownerName)}
                    <br>
                    📍 ${escapeHTML(post.location || "Location not specified")}
                    <br>
                    📅 ${escapeHTML(post.date)}
                </div>

                <div class="listing-actions">
                    <button class="outline-btn"
                        onclick="toggleSave('${post.id}')">
                        ${isSaved ? "♥ Saved" : "♡ Save"}
                    </button>

                    ${currentUser && post.owner === currentUser.email
                        ? `<button class="delete-btn"
                            onclick="deletePost('${post.id}')">
                            Delete
                           </button>`
                        : ""}
                </div>
            </div>
        </article>
    `;
}


// RENDER ALL POSTS
function renderAllPosts() {
    const container = document.getElementById("allPosts");

    let filtered = posts.filter(post =>
        currentFilter === "All" || post.category === currentFilter
    );

    container.innerHTML = filtered.length
        ? filtered.map(createPostCard).join("")
        : `<div class="empty-state">No posts found in this category yet.</div>`;
}


// HOME POSTS
function renderHomePosts() {
    const container = document.getElementById("homePosts");

    const recent = posts.slice(0, 3);

    container.innerHTML = recent.length
        ? recent.map(createPostCard).join("")
        : `<div class="empty-state">
            🌱 Be the first to share something with your community!
            <br><br>
            <button onclick="showPage('create')">Create First Post</button>
           </div>`;
}


// FILTER CATEGORIES
function filterCategory(category) {
    currentFilter = category;

    showPage("posts");

    document.querySelectorAll(".filter-bar button").forEach(button => {
        button.classList.toggle(
            "active",
            button.textContent.toLowerCase().replace(/s$/, "") ===
            category.toLowerCase() ||
            (category === "All" && button.textContent === "All")
        );
    });

    renderAllPosts();
}


// SEARCH
function searchPosts() {
    const query = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    if (!query) {
        currentFilter = "All";
        showPage("posts");
        return;
    }

    showPage("posts");

    const results = posts.filter(post =>
        post.title.toLowerCase().includes(query) ||
        post.description.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.location.toLowerCase().includes(query)
    );

    document.getElementById("allPosts").innerHTML = results.length
        ? results.map(createPostCard).join("")
        : `<div class="empty-state">No matching posts found.</div>`;
}


// DELETE POST
function deletePost(id) {
    if (!confirm("Are you sure you want to delete this post?")) return;

    posts = posts.filter(post => post.id !== id);

    savedPosts = savedPosts.filter(savedId => savedId !== id);

    saveData();

    renderMyPosts();
}


// SAVE / UNSAVE
function toggleSave(id) {
    if (!currentUser) {
        showPage("auth");
        return;
    }

    if (savedPosts.includes(id)) {
        savedPosts = savedPosts.filter(savedId => savedId !== id);
    } else {
        savedPosts.push(id);
    }

    saveData();

    renderAllPosts();
    renderHomePosts();
    renderProfile();

    if (document.getElementById("saved").classList.contains("active")) {
        renderSavedPosts();
    }
}


// MY POSTS
function renderMyPosts() {
    const container = document.getElementById("myPosts");

    const mine = posts.filter(post =>
        post.owner === currentUser.email
    );

    container.innerHTML = mine.length
        ? mine.map(createPostCard).join("")
        : `<div class="empty-state">
            📝 You haven't published any posts yet.
            <br><br>
            <button onclick="showPage('create')">Create a Post</button>
           </div>`;
}


// SAVED POSTS
function renderSavedPosts() {
    const container = document.getElementById("savedPosts");

    const saved = posts.filter(post =>
        savedPosts.includes(post.id)
    );

    container.innerHTML = saved.length
        ? saved.map(createPostCard).join("")
        : `<div class="empty-state">
            🔖 You haven't saved any posts yet.
           </div>`;
}


// PROFILE
function renderProfile() {
    if (!currentUser) return;

    document.getElementById("profileName").textContent =
        currentUser.name;

    document.getElementById("profileEmail").textContent =
        currentUser.email;

    document.getElementById("profileBio").textContent =
        currentUser.bio || "Welcome to my community profile!";

    const mine = posts.filter(post =>
        post.owner === currentUser.email
    );

    document.getElementById("postCount").textContent = mine.length;
    document.getElementById("savedCount").textContent = savedPosts.length;

    document.getElementById("profilePosts").innerHTML =
        mine.length
            ? mine.slice(0, 3).map(createPostCard).join("")
            : `<div class="empty-state">No recent listings yet.</div>`;
}


// SETTINGS
function loadSettings() {
    if (!currentUser) return;

    document.getElementById("settingsName").value =
        currentUser.name;

    document.getElementById("settingsEmail").value =
        currentUser.email;

    document.getElementById("settingsBio").value =
        currentUser.bio || "";
}


function saveSettings(event) {
    event.preventDefault();

    const name = document.getElementById("settingsName").value.trim();
    const bio = document.getElementById("settingsBio").value.trim();

    if (!name) {
        alert("Please enter a display name.");
        return;
    }

    currentUser.name = name;
    currentUser.bio = bio;

    localStorage.setItem("cenUser", JSON.stringify(currentUser));

    const accounts = JSON.parse(
        localStorage.getItem("cenAccounts") || "[]"
    );

    const account = accounts.find(a => a.email === currentUser.email);

    if (account) {
        account.name = name;
        localStorage.setItem("cenAccounts", JSON.stringify(accounts));
    }

    posts.forEach(post => {
        if (post.owner === currentUser.email) {
            post.ownerName = name;
        }
    });

    saveData();

    alert("Your profile has been updated!");

    showPage("profile");
}


// NOTIFICATIONS
function renderNotifications() {
    const container = document.getElementById("notificationList");

    container.innerHTML = notifications.length
        ? notifications.map(item => `
            <div class="notification-item ${item.read ? "" : "unread"}">
                <strong>🔔 ${escapeHTML(item.message)}</strong>
                <p>${item.read ? "Read" : "New notification"}</p>
            </div>
        `).join("")
        : `<div class="empty-state">You're all caught up!</div>`;
}


function markAllRead() {
    notifications.forEach(item => item.read = true);

    saveData();
    renderNotifications();
}


// INITIALISE WEBSITE
updateHeader();
renderHomePosts();
renderAllPosts();


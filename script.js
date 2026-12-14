
/* =================================
   CEN - WEBSITE FUNCTIONALITY
================================= */

// DATA
let currentUser = JSON.parse(localStorage.getItem("cenUser") || "null");

let posts = JSON.parse(localStorage.getItem("cenPosts") || "[]");

let savedPosts = currentUser
    ? JSON.parse(localStorage.getItem("cenSaved_" + currentUser.username) || "[]")
    : [];

let notifications = JSON.parse(
    localStorage.getItem("cenNotifications") || "[]"
);

let currentFilter = "All";
let authMode = "login";

// BACKEND API
const API_URL = "http://127.0.0.1:8000/api/posts/";

// FETCH POSTS FROM DJANGO
async function fetchPosts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch posts");
        }

        posts = await response.json();

        renderHomePosts();
        renderAllPosts();

    } catch (error) {
        console.error("Error fetching posts:", error);
    }
}


// SAVE DATA
function saveData() {
    localStorage.setItem("cenPosts", JSON.stringify(posts));
    if (currentUser) {
    localStorage.setItem(
        "cenSaved_" + currentUser.username,
        JSON.stringify(savedPosts)
    );
}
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
const username = document.getElementById("authUsername");

username.hidden = false;
username.required = true;
username.placeholder = mode === "login"
    ? "Username"
    : "Choose a Username";

const email = document.getElementById("authEmail");

email.hidden = mode === "login";
email.required = mode === "signup";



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



// LOGIN / SIGN UP WITH DJANGO

async function authenticate(event) {
    event.preventDefault();

    const name = document.getElementById("authName").value.trim();
    const username = document.getElementById("authUsername").value.trim();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    const isSignup = authMode === "signup";

    const url = isSignup
        ? "http://127.0.0.1:8000/api/register/"
        : "http://127.0.0.1:8000/api/login/";

    const userData = isSignup
        ? { username, email, password }
        : { username, password };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert("Authentication failed:\n" + JSON.stringify(data));
            return;
        }

        localStorage.setItem("cenToken", data.token);

        currentUser = {
            name: name || data.username,
            username: data.username,
            email: data.email || email,
            bio: "Welcome to my community profile!"
        };

        localStorage.setItem("cenUser", JSON.stringify(currentUser));
savedPosts = JSON.parse(
    localStorage.getItem("cenSaved_" + currentUser.username) || "[]"
);
        updateHeader();
        document.getElementById("authForm").reset();

        alert(isSignup
            ? "Account created successfully!"
            : "Login successful!");

        showPage("about");

    } catch (error) {
        console.error("Authentication error:", error);
        alert("Cannot connect to the Django server.");
    }
}



// LOGOUT
function logoutUser() {
    if (!currentUser) return;

    localStorage.removeItem("cenUser");
    localStorage.removeItem("cenToken");

    currentUser = null;
    savedPosts = [];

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


// CREATE POST - SAVE TO DJANGO


async function createPost(event) {
    event.preventDefault();

    if (!currentUser) {
        showPage("auth");
        return;
    }

    const title = document.getElementById("postTitle").value.trim();
    const category = document.getElementById("postCategory").value;
    const description = document.getElementById("postDescription").value.trim();
    const location = document.getElementById("postLocation").value.trim();
    const imageFile = document.getElementById("postImage").files[0];

    const postType = category === "Need" ? "REQUEST" : "OFFER";

    const formData = new FormData();

    formData.append("title", title);
    formData.append("category", category);
    formData.append("description", description);
    formData.append("location", location);
    formData.append("post_type", postType);

    if (imageFile) {
        formData.append("image", imageFile);
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": "Token " + localStorage.getItem("cenToken")
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(data));
        }

        posts.unshift(data);

        saveData();

        document.getElementById("postForm").reset();
        document.getElementById("imagePreview").hidden = true;
        selectedPostImage = "";

        alert("Your post has been published!");

        await fetchPosts();
        showPage("posts");

    } catch (error) {
        console.error("Post creation error:", error);
        alert("Unable to publish post: " + error.message);
    }
}


// CREATE POST CARD

function createPostCard(post) {
    const isSaved = savedPosts.some(
        savedId => String(savedId) === String(post.id)
    );

    // Use the first illustration as the post preview
    const previewImage = post.images?.[0] || post.image || "";

    const ownerName = post.owner_username || "Unknown";
    return `
        <article class="listing-card">

            ${previewImage ? `
                <img class="listing-image"
                     src="${previewImage}"
                     alt="${escapeHTML(post.title)}">
            ` : ""}

            <div class="listing-content">

                <span class="tag">${escapeHTML(post.category)}</span>

                <h3>${escapeHTML(post.title)}</h3>

                <p>${escapeHTML(post.description)}</p>

                <div class="listing-meta">
                    👤 ${escapeHTML(ownerName)}
                    <br>
                    📍 ${escapeHTML(post.location || "Location not specified")}
                    <br>
                    📅 ${escapeHTML(post.created_at || post.date || "Date unavailable")}
                </div>

                <div class="listing-actions">

                    <button class="outline-btn"
                        onclick="toggleSave('${post.id}')">
                        ${isSaved ? "♥ Saved" : "♡ Save"}
                    </button>

                    <button class="outline-btn"
                        onclick="openPostDetails('${post.id}')">
                        View Details →
                    </button>

                </div>
            </div>
        </article>
    `;
}

// OPEN POST DETAILS
function openPostDetails(id) {
    const post = posts.find(
        item => String(item.id) === String(id)
    );

    if (!post) {
        alert("Post not found.");
        return;
    }

    const images = post.images || (post.image ? [post.image] : []);

    const ownerName = post.owner_username ||
                      post.ownerName ||
                      (post.owner ? "Community Member #" + post.owner : "Unknown");

    document.getElementById("postDetailsContent").innerHTML = `
        <div class="post-details-card">

            <div class="post-details-images">
                ${images.length
                    ? images.map(image => `
                        <img src="${image}" alt="${escapeHTML(post.title)}">
                    `).join("")
                    : `<div class="empty-state">No illustrations available.</div>`
                }
            </div>

            <span class="tag">${escapeHTML(post.category)}</span>

            <h1>${escapeHTML(post.title)}</h1>

            <p>${escapeHTML(post.description)}</p>

            <div class="post-details-meta">
                <p>📍 ${escapeHTML(post.location || "Location not specified")}</p>
                <p>👤 Posted by: ${escapeHTML(ownerName)}</p>
                <p>📅 ${escapeHTML(post.created_at || post.date || "Date unavailable")}</p>
            </div>

            <div class="owner-preview">
    <h3>Post Owner</h3>

    ${post.owner_username
        ? `<p>
            <button class="owner-link"
                onclick="openUserPreview('${escapeHTML(post.owner_username)}')">
                @${escapeHTML(post.owner_username)}
            </button>
           </p>`
        : `<p>Unknown</p>`
    }

    <p>Community member</p>
</div>

        </div>
    `;

    showPage("post-details");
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

    const postId = String(id);

    if (savedPosts.some(savedId => String(savedId) === postId)) {
        savedPosts = savedPosts.filter(
            savedId => String(savedId) !== postId
        );
    } else {
        savedPosts.push(postId);
    }

    saveData();

    renderAllPosts();
    renderHomePosts();
    renderProfile();
    renderSavedPosts();
}

// MY POSTS
function renderMyPosts() {
    const container = document.getElementById("myPosts");

    const mine = posts.filter(post =>
        post.owner_username === currentUser.username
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
        savedPosts.some(savedId =>
            String(savedId) === String(post.id)
        )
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
    post.owner_username === currentUser.username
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
fetchPosts();
//UserPreview

async function openUserPreview(username) {
    const userPosts = posts.filter(post =>
        post.owner_username === username
    );

    document.getElementById("previewUsername").textContent =
        "@" + username;

    document.getElementById("previewBio").textContent = "Loading...";

    document.getElementById("previewActivity").textContent =
        userPosts.length + " community listings published";

    document.getElementById("previewUserPosts").innerHTML =
        userPosts.length
            ? userPosts.slice(0, 3).map(createPostCard).join("")
            : "<p>This member hasn't published any posts yet.</p>";

    showPage("user-preview");

    try {
        const response = await fetch(
            `http://127.0.0.1:8000/api/users/${encodeURIComponent(username)}/`
        );

        if (!response.ok) {
            throw new Error("Could not load profile");
        }

        const profile = await response.json();

        document.getElementById("previewBio").textContent =
            profile.bio || "This member hasn't added a bio yet.";

    } catch (error) {
        console.error("Profile loading error:", error);

        document.getElementById("previewBio").textContent =
            "Unable to load About Me information.";
    }
}




















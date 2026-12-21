
const form = document.getElementById("search-form");
const usernameInput = document.getElementById("username");
const statusMessage = document.getElementById("status");
const profile = document.getElementById("profile");
const searchButton = form.querySelector("button");

function showError(message) {
    statusMessage.textContent = message;
    statusMessage.classList.add("error");
}

function displayProfile(user) {
    document.getElementById("avatar").src = user.avatar_url;
    document.getElementById("name").textContent = user.name || user.login;
    document.getElementById("login").textContent = "@" + user.login;
    document.getElementById("bio").textContent = user.bio || "No biography available.";

    document.getElementById("repos").textContent = user.public_repos;
    document.getElementById("followers").textContent = user.followers;

    document.getElementById("profile-link").href = user.html_url;

    profile.hidden = false;
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (searchButton.disabled) {
        return;
    }

    const username = usernameInput.value.trim();

    profile.hidden = true;
    statusMessage.classList.remove("error");

    if (!username) {
        showError("Please enter a GitHub username.");
        return;
    }

    statusMessage.textContent = "Loading profile...";
    searchButton.disabled = true;

    try {
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`
        );

        if (response.status === 404) {
            showError("GitHub user not found.");
            return;
        }

        if (response.status === 403 || response.status === 429) {
            showError("GitHub API access is limited. Please try again later.");
            return;
        }

        if (!response.ok) {
            showError("Something went wrong. Please try again.");
            return;
        }

        const user = await response.json();

        displayProfile(user);
        statusMessage.textContent = "";

    } catch (error) {
        showError("Unable to load the profile. Check your internet connection and try again.");
    } finally {
        searchButton.disabled = false;
    }
});

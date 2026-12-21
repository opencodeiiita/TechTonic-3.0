
// Get HTML elements
const searchForm = document.getElementById("search-form");
const usernameInput = document.getElementById("username");
const searchButton = document.getElementById("search-button");

const loadingMessage = document.getElementById("loading");
const errorMessage = document.getElementById("error-message");
const profileCard = document.getElementById("profile-card");

const avatar = document.getElementById("avatar");
const nameElement = document.getElementById("name");
const bioElement = document.getElementById("bio");

const repositoriesElement = document.getElementById("repositories");
const followersElement = document.getElementById("followers");
const profileLink = document.getElementById("profile-link");

// Listen for form submission
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = usernameInput.value.trim();

    if (!username) {
        showError("Please enter a GitHub username.");
        return;
    }

    // Reset the previous search state
    errorMessage.hidden = true;
    profileCard.hidden = true;
    loadingMessage.hidden = false;
    searchButton.disabled = true;

    try {
        // Request GitHub user information
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`
        );

        // Handle HTTP errors
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("User not found. Check the username and try again.");
            }

            if (response.status === 403) {
                throw new Error("GitHub API rate limit reached. Please try again later.");
            }

            throw new Error(`GitHub API error: ${response.status}`);
        }

        // Convert JSON response into a JavaScript object
        const user = await response.json();

        // Display the returned profile information
        displayProfile(user);

    } catch (error) {
        if (error instanceof TypeError) {
            showError("Network error. Please check your internet connection.");
        } else {
            showError(error.message);
        }

    } finally {
        // Always restore the interface
        loadingMessage.hidden = true;
        searchButton.disabled = false;
    }
});

function displayProfile(user) {

    // Display avatar
    avatar.src = user.avatar_url;
    avatar.alt = `${user.login}'s GitHub avatar`;

    // Use login as fallback when name is null
    nameElement.textContent = user.name || user.login;

    // Handle missing bio
    bioElement.textContent = user.bio || "No bio available.";

    // Display statistics
    repositoriesElement.textContent = user.public_repos;
    followersElement.textContent = user.followers;

    // Set GitHub profile URL
    profileLink.href = user.html_url;

    // Reveal profile card
    profileCard.hidden = false;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

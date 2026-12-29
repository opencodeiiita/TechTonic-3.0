const form = document.getElementById("search-form");
const input = document.getElementById("username");
const statusText = document.getElementById("status");
const card = document.getElementById("card");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = input.value.trim();
  if (!username) {
    card.classList.add("hidden");
    statusText.textContent = "Please type a GitHub username first.";
    return;
  }

  statusText.textContent = "Loading profile...";
  card.classList.add("hidden");

  try {
    const response = await fetch(
      "https://api.github.com/users/" + encodeURIComponent(username)
    );

    if (response.status === 404) {
      statusText.textContent = "No GitHub user found with that username.";
      return;
    }

    if (response.status === 403) {
      statusText.textContent = "GitHub rate limit reached. Please try again later.";
      return;
    }

    if (!response.ok) {
      statusText.textContent = "Something went wrong. Please try again.";
      return;
    }

    const user = await response.json();
    showProfile(user);
    statusText.textContent = "";
  } catch (error) {
    statusText.textContent = "Network error. Check your internet and try again.";
  }
});

function showProfile(user) {
  const avatar = document.getElementById("avatar");
  avatar.src = user.avatar_url;
  avatar.alt = user.login + " avatar";

  document.getElementById("name").textContent = user.name || user.login;
  document.getElementById("login").textContent = "@" + user.login;
  document.getElementById("bio").textContent = user.bio || "No bio added.";
  document.getElementById("repos").textContent = user.public_repos;
  document.getElementById("followers").textContent = user.followers;
  document.getElementById("following").textContent = user.following;

  const link = document.getElementById("profile-link");
  link.href = user.html_url;

  card.classList.remove("hidden");
}

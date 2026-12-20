const form = document.querySelector('form');
const input = document.querySelector('#username');
const button = form.querySelector('button');
const status = document.querySelector('#status');
const card = document.querySelector('article');

function renderProfile(profile) {
  document.querySelector('#avatar').src = profile.avatar_url;
  document.querySelector('#name').textContent = profile.name || profile.login;
  document.querySelector('#bio').textContent = profile.bio || 'No public bio.';
  document.querySelector('#repos').textContent = profile.public_repos.toLocaleString();
  document.querySelector('#followers').textContent = profile.followers.toLocaleString();
  document.querySelector('#profile').href = 'https://github.com/' + encodeURIComponent(profile.login);
  card.hidden = false;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  const username = input.value.trim();
  card.hidden = true;
  if (!username) {
    status.textContent = 'Enter a GitHub username.';
    input.focus();
    return;
  }

  button.disabled = true;
  status.textContent = 'Looking up the profile…';
  try {
    const response = await fetch('https://api.github.com/users/' + encodeURIComponent(username));
    if (response.ok) {
      renderProfile(await response.json());
      status.textContent = 'Profile found.';
    } else if (response.status === 404) {
      status.textContent = 'No public profile found for that username.';
    } else if (response.status === 403 || response.status === 429) {
      status.textContent = 'GitHub is limiting requests. Try again later.';
    } else {
      status.textContent = 'GitHub returned an error. Try again later.';
    }
  } catch {
    status.textContent = 'Could not reach GitHub. Check your connection and try again.';
  } finally {
    button.disabled = false;
  }
});

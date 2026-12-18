# Contributing to the OpenCode WebDev Sandbox

Welcome to the WebDev wing sandbox! If this is your first time opening a Pull Request, you're in the right place. Read through this guide once before you start coding—it'll save you from the most common Git headaches.

> [!IMPORTANT]
> **Everything WebDev lives on the `webdev` branch.**
> Always branch off **`webdev`** and set **`webdev`** as the base branch when opening your Pull Request. PRs targeting `main` will not be merged.

---

## 1. Setup & Git Workflow

### Step 1: Fork the repository
Click **Fork** at the top right of the repo.
> **Heads up:** Uncheck **"Copy the `main` branch only"** on the fork screen so the `webdev` branch is copied to your fork too.

### Step 2: Clone and switch to `webdev`
```bash
git clone [https://github.com/](https://github.com/)<your-github-username>/<repo-name>.git
cd <repo-name>
git checkout webdev
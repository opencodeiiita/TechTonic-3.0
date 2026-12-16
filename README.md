# ⚡ TechTonic 3.0

**TechTonic 3.0** is the official **First-Year Training & Practice Repository of OpenCode**, designed to onboard beginners into real-world open-source workflows through guided, wing-specific tasks.

> [!IMPORTANT]
> The `main` branch does **not** contain project code. All starter code, issues, and contributions live inside the respective **wing branches**.

---

## 📋 Table of Contents

- [Objective](#-objective)
- [Who Can Contribute](#-who-can-contribute)
- [Wing-Wise Branch Structure](#-wing-wise-branch-structure)
- [How to Contribute](#-how-to-contribute)
- [Pull Request Rules](#-pull-request-rules)
- [Need Help?](#-need-help)

---

## 🎯 Objective

TechTonic exists to:

- **Teach the fundamentals of every wing** through fun, hands-on tasks and challenges
- **Help beginners explore different domains** while learning core principles, tools, and workflows
- **Build Git, GitHub, and open-source confidence** to prepare contributors for advanced OpenCode repositories

---

## 🧩 Who Can Contribute?

- **First-year contributors only**
- **Beginner-friendly & mentor-guided** — prior open-source experience is not required

---

## 🌿 Wing-Wise Branch Structure

TechTonic follows a **branch-based wing system**. Pick a wing that matches your interests and work strictly inside its corresponding branch:

| Wing | Branch |
| :--- | :--- |
| Web Development | `webdev` |
| AI / ML | `aiml` |
| Design | `design` |
| Game Development | `gamedev` |

Each wing branch includes:

- **4–5 beginner-friendly issues**
- **Starter project code**
- **A wing-specific `README.md`** with setup instructions, guidelines, and mentor contact details

---

## 🛠 How to Contribute

### 1. Pick an Issue

1. Open the **Issues** tab in this repository.
2. Choose an issue you want to solve.
3. Read the issue description carefully to confirm **which wing branch** it belongs to (e.g., `webdev`, `appdev`, `aiml`).

### 2. Fork the Repository (All Branches)

1. Click **Fork** at the top right of this repository.
2. **Uncheck** *"Copy the `main` branch only"* so all wing branches are included in your fork.

> [!TIP]
> Already forked only the `main` branch? Add the original repository as `upstream` and fetch the wing branch you need:
> ```bash
> git remote add upstream <original-repo-url>
> git fetch upstream <wing-branch>
> git checkout -b <wing-branch> upstream/<wing-branch>
> ```

### 3. Clone & Switch to Your Wing Branch

```bash
# Clone your fork
git clone <your-fork-url>
cd TechTonic-3.0

# Switch to the target wing branch (example: webdev)
git checkout <wing-branch>
```

Read the `README.md` inside that wing branch before writing code for any branch-specific setup or submission rules.

### 4. Make Your Changes & Push

```bash
# Stage and commit your changes
git add .
git commit -m "Describe your change clearly"

# Push to the same wing branch on your fork
git push origin <wing-branch>
```

### 5. Open a Pull Request

1. Go to your fork on GitHub and click **Compare & pull request**.
2. Set the **base branch** to the **same wing branch** (e.g., `webdev`), **not** `main`.
3. Reference the issue number in your PR description (e.g., `Closes #<issue-number>`) and wait for mentor review.

---

## 📜 Pull Request Rules

> [!CAUTION]
> Pull requests opened against `main`, or created from a fork containing only `main`, will be **rejected**.

- Work **only** inside the wing branch specified by your issue.
- Follow the instructions in your wing branch's `README.md`.
- Keep each PR focused on a single issue with clean, descriptive commit messages.

---

## 🆘 Need Help?

Each wing branch contains its **own `README.md`** with:

- Branch-specific setup and contribution guidelines
- The **Discord IDs of that wing's maintainers/mentors**

If you are stuck or need clarification, reach out to the mentors listed in your wing branch's `README.md`.

> [!WARNING]
> Do **not** DM random mentors. Always use the Discord IDs listed in your wing branch's `README.md`.

---

> *Learn. Build. Rise.* 🚀

<!-- Contributor Card -->
<table>
  <tr>
    <td align="center" width="150">
      <a href="https://github.com/vishvendrasingh-maker">
        <img src="https://github.com/vishvendrasingh-maker.png?size=160" width="105" height="105" alt="Vishvendra Singh" />
      </a>
      <br />
      <a href="https://github.com/vishvendrasingh-maker">
        <img src="https://img.shields.io/badge/@vishvendrasingh--maker-0d1117?style=flat-square&logo=github&logoColor=white" alt="GitHub" />
      </a>
    </td>
    <td width="600">
      <h3><a href="https://github.com/vishvendrasingh-maker">Vishvendra Singh</a></h3>
      <img src="https://img.shields.io/badge/Contributor-238636?style=flat-square" alt="Contributor" />
      <img src="https://img.shields.io/badge/OpenCode-%2726-1f6feb?style=flat-square" alt="OpenCode" />
      <br /><br />
      <b>Stack:</b> <code>HTML</code> <code>CSS</code> <code>JavaScript</code>
      <br />
      <b>One-liner:</b> <i>"Keep doing hard work and let your result shine it."</i>
    </td>
  </tr>
</table>


# Owner page: create and install the bot's GitHub App (F-059-T02)

The page for owner step coordinator:F-059-T02, written in F-059-T01. Today the live index opens its daily
derived-closing bot PRs with the owner's fine-grained token (`~/.coordinator-index/github-write-token`,
[live index install](../live-index-install.md), section 8). After this page and F-059-T03 they open as a
GitHub App that can only write contents and pull requests and that you can revoke on its own. About
15 minutes, on the base that runs the live index (today NERV-01). Agents never run these steps. Nothing
here goes into Git: the private key stays in the service's data folder.

## 1. Create the App

1. Open <https://github.com/settings/apps/new> (Settings → Developer settings → GitHub Apps → New GitHub App),
   signed in as `voidbrain`.
2. **GitHub App name**: `voidbrain-coordinator-bot`. The name must be unique across GitHub; if it is
   taken, add a suffix (for example `voidbrain-coordinator-bot-2`) and use your name wherever this page
   says `voidbrain-coordinator-bot`.
3. **Homepage URL**: `https://github.com/voidbrain/coordinator`.
4. **Identifying and authorizing users**: leave every box empty (no callback URL, no device flow).
5. **Post installation**: leave empty.
6. **Webhook**: untick **Active**. The bot calls GitHub and never receives events.
7. **Repository permissions**: **Contents: Read and write**, **Pull requests: Read and write**.
   **Metadata** turns to Read-only by itself. Leave every other repository permission, every
   organization permission and every account permission at No access. No Actions or Workflows write:
   the bot only commits task files.
8. **Subscribe to events**: leave all unticked.
9. **Where can this GitHub App be installed?**: **Only on this account**.
10. Press **Create GitHub App**.

Expected: the App's General page opens and shows **App ID** (a number) under About.

## 2. Make its private key

1. On the same General page, scroll to **Private keys** and press **Generate a private key**. The browser
   downloads a file named `voidbrain-coordinator-bot.<date>.private-key.pem` into Downloads. GitHub keeps
   only its public half, so this file is the only copy.
2. In Terminal on the base, paste this. It moves the key into the service's data folder, readable only
   by you, and leaves no copy in Downloads:

```bash
mv ~/Downloads/voidbrain-coordinator-bot.*.private-key.pem ~/.coordinator-index/github-app.pem
chmod 600 ~/.coordinator-index/github-app.pem
ls -l ~/.coordinator-index/github-app.pem; ls ~/Downloads/*.private-key.pem
```

Expected: one line that starts with `-rw-------` and ends with `github-app.pem`, then
`no matches found` (or `No such file or directory`) for Downloads. Never attach the key to a chat, an
issue or a commit. If it leaks: on the General page, delete that key under Private keys and generate
a new one.

## 3. Install it on the repositories

1. On the App's page, open **Install App** in the left column and press **Install** next to `voidbrain`.
2. Choose **Only select repositories** and select every repository the live index reads. Today that is
   thirteen: `coordinator`, `nerv`, `gauntlet-protocol`, `project-harness`, `FPVBuddy`, `Grover`,
   `openbando`, `hobo`, `bricks`, `Clay`, `Blueprints`, `blocks` and
   `jf-sebastian-army` (`voidbrain/coordinator` and the
   `repositories` of `.solution.json`). A repository added to `.solution.json` later is added here too
   (Settings → Applications → Installed GitHub Apps → `voidbrain-coordinator-bot` → Configure).
3. Press **Install**.

Expected: the page that opens lists the thirteen repositories and the permissions "Read access to
metadata" and "Read and write access to code and pull requests". Its address ends in
`/settings/installations/<number>`: that number is the installation ID.

## 4. Write down the two IDs

The App ID (section 1) and the installation ID (section 3) are not secrets. In Terminal, replace the
two numbers and paste:

```bash
printf '{ "appId": %s, "installationId": %s }\n' 123456 78901234 > ~/.coordinator-index/github-app.json
cat ~/.coordinator-index/github-app.json
```

Expected: one line such as `{ "appId": 123456, "installationId": 78901234 }` with your numbers.

## 5. Check and reply

```bash
gh api /apps/voidbrain-coordinator-bot -q '.permissions'
```

Expected: `{"contents":"write","metadata":"read","pull_requests":"write"}`. If GitHub answers
`404`, open <https://github.com/settings/apps/voidbrain-coordinator-bot/permissions> and compare by eye.

Reply ok in chat with the App's name. F-059-T03 then makes the service open its bot PRs as the App,
reading `~/.coordinator-index/github-app.pem` and `github-app.json`. Keep the old
`github-write-token` until F-059-T03's first bot PR shows the App as author; F-059-T03 then names the
token to delete under your fine-grained tokens.

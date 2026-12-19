# Hoardbound Multiplayer | New computer handoff

**Start here.** This is the four-player, two-screen edition. The public [multiplayer-live branch](https://github.com/krpratamgupta-blip/Hoardbound-Multiplayer/tree/multiplayer-live) is the release source. Select it explicitly. GitHub defaults to `main`. The old `Our-Game` repository and the `hoardbound` Worker belong to other editions.

| I want to… | Go here |
| --- | --- |
| Try it immediately | [Solo practice](https://hoardbound-multiplayer.krpratamgupta.workers.dev/practice) |
| Get the editable project | [Download multiplayer-live ZIP](https://github.com/krpratamgupta-blip/Hoardbound-Multiplayer/archive/refs/heads/multiplayer-live.zip) or follow section 2 |
| Host a party on a new Windows computer | Complete sections 2 and 3 once, then use section 4 |
| Test four phones without touching the live party | Section 5 |
| Update the website from GitHub | Section 6 |
| Give another ChatGPT session the project | Upload this file and paste the prompt below |

## 1. Brief for the next ChatGPT or Codex session

> I'm moving Hoardbound Multiplayer to a new Windows PC. Use this handoff and the public GitHub repository krpratamgupta-blip/Hoardbound-Multiplayer, branch multiplayer-live. Check the current branch, local edits and remote commits before working. Preserve other people's changes. Help me install dependencies, run the tests and restore the host on the existing hoardbound-multiplayer Cloudflare Worker. Check the live site and Git integration before deploying. Keep the same room, storage and player controls. Explain any change that will replace a host key or affect a live game before doing it. Never ask me to paste passwords, tokens, cookies, private pairing links or host.dat into chat. For game changes, test both screen layouts, commit the intended files, push to multiplayer-live and verify the GitHub commit. Report separately whether Cloudflare actually updated. Leave main and the older game alone.

**Verified on 18 December 2026.** The latest gameplay commit at handoff was [08fbb7c](https://github.com/krpratamgupta-blip/Hoardbound-Multiplayer/commit/08fbb7c6780adb4925f2fb15d28ef58c1c86275f). It fixes clipped torch posts at both bridges and screen-shake edges. The four public routes returned HTTP 200. The live right screen, spectator view and practice page still used the older bridge art. The GitHub connection was awaiting authorization. **Automatic deployment was unconfirmed.** Recheck this after moving. Future commits may supersede this snapshot.

**Before wiping the old PC**, make sure you can sign in to GitHub and the Cloudflare account that owns `krpratamgupta.workers.dev` from another device, including any second factor. Keep a copy of this guide and the branch ZIP off the old PC. If possible, complete a new-PC host test first. GitHub holds the program. Cloudflare runs the server and stores the live room. Neither the private host key nor live results are part of the ZIP.

## 2. Get the project running

For practice only, extract the complete ZIP and open **index.html**. The separate **practice/index.html** is a self-contained practice build. Solo practice runs locally and does not admit phones or affect live results.

For hosting and development, install [Git for Windows](https://git-scm.com/downloads/win) and [Node.js](https://nodejs.org/en/download) with npm. Node 22.24.0 was used for the restore test. The project requires Node 22 or newer. [GitHub Desktop](https://desktop.github.com/) is optional and useful for pushing with your GitHub account. Open PowerShell in a folder where you keep projects.

```powershell
git clone --branch multiplayer-live https://github.com/krpratamgupta-blip/Hoardbound-Multiplayer.git
Set-Location .\Hoardbound-Multiplayer
git status -sb
git log -1 --oneline
node --version
npm.cmd ci
npm.cmd test
```

If you already cloned it, open PowerShell inside the folder containing `package.json`. Check `git status -sb`, run `git fetch origin`, switch with `git switch multiplayer-live` and fast-forward with `git pull --ff-only` when the working tree is clean. Stop and inspect any local changes or divergence. In GitHub Desktop the equivalent is **Current branch → multiplayer-live → Fetch origin → Pull origin**. A downloaded ZIP has no Git history. Use a clone for future pushes.

The clean install uses `package-lock.json` to install Wrangler 4.175.0 and ws 8.23.1. The test should report **324 combinations, 36 wins** and build **five self-contained pages**. It checks game rules, party behavior, awards and page separation. Run commands below from the project root unless stated otherwise.

## 3. Restore the private host on Windows

**Try the [host dashboard](https://hoardbound-multiplayer.krpratamgupta.workers.dev/host) first.** A working host sees **Party host** and the controls. A fresh browser normally gets a private-booth message. Signing into GitHub or Cloudflare alone does not pair a game browser.

- If this Windows user already has a working launcher, run **Open Online Booth.cmd**. To choose a specific Chrome profile, run **cloud/Renew Chrome Booth.cmd**, copy the private link and open it in that profile within 90 seconds. A fresh link replaces the previous unused ticket. Never project or share that link.
- On a new PC, `cloud/.private/host.dat` is intentionally absent. It is encrypted for the original Windows user. Copying just that file will not restore access. The following recovery creates a new key on the new machine.

### One-time production recovery

**This publishes the checked-out game and replaces the old launcher key on a fresh install.** Do it between parties. Check outstanding awards first if you have access. Confirm the branch and intended code before proceeding. If the branch is newer than the live website, this will also publish those changes.

1. Run the section 2 tests first. Use one PowerShell window for both blocks. Sign in in the browser with the Cloudflare account that owns the existing **hoardbound-multiplayer** Worker.

```powershell
$cli = (Resolve-Path .\node_modules\.bin\wrangler.cmd).Path
& $cli login --scopes account:read workers_scripts:write
& $cli whoami
git branch --show-current
git log -1 --oneline
```

2. Check the account in [Cloudflare](https://dash.cloudflare.com/) under **Workers & Pages → hoardbound-multiplayer**. If the account or Worker is wrong, log out with `& $cli logout` and stop. If correct, run this block. It tests and builds before uploading, then logs Wrangler out.

```powershell
try {
    & .\cloud\deploy.ps1 -Wrangler $cli
} finally {
    & $cli logout
}
```

3. Look for a successful deployment with the exact address `https://hoardbound-multiplayer.krpratamgupta.workers.dev`. Run **Open Online Booth.cmd** from the project folder. The launcher exchanges the local key for a one-use ticket. Keep this project folder under the same Windows user for future renewals.
4. Verify **Party host**, the QR, a phone at **Join**, and the second display. A paired browser can open the site root or Cloudflare’s **Visit** button for up to seven days. Use the launcher again when access expires. Previously paired browsers can remain valid until expiry even after a key change. Remove your personal data from the old computer before transferring it.

The deployment script stores the key under `cloud/.private/` and sends its SHA-256 verifier as `HOST_HASH`. Never commit that directory, a real verifier, credentials, browser data or emulator storage. Keep the host key on the operator PC.

## 4. Run an event

| Device | Open | Expected behavior |
| --- | --- | --- |
| Left laptop | [Host](https://hoardbound-multiplayer.krpratamgupta.workers.dev/host) | Paired host, QR at top left and collapsible controls |
| Right laptop | [East screen](https://hoardbound-multiplayer.krpratamgupta.workers.dev/right) | East half of the same map, across the bridges |
| Player phones | [Join](https://hoardbound-multiplayer.krpratamgupta.workers.dev/join) | Nickname, hero picker, joystick, route buttons and A |
| Audience | [Watch](https://hoardbound-multiplayer.krpratamgupta.workers.dev/watch) | Read-only full map |
| Practice | [Practice](https://hoardbound-multiplayer.krpratamgupta.workers.dev/practice) | Independent solo game |

1. Put laptops side by side, use the same browser zoom and press F11 for full screen. Opening **East screen** normally switches the host to the west half. **Show west half here** and **Show full map here** override the automatic layout. Both computers and the phones need internet access. They can use different networks.
2. Players scan the QR or open **Join**, choose a public nickname up to 16 characters and pick Rowan, Pip, Lumi or Moss. Match their displayed code, collect **2 physical coins** and select **Admit**. For a guest without a phone, use **Play on this PC → Add PC player**. The one PC seat counts toward the four-player limit.
3. Select **Start with … players** when one to four admitted players are online. After a three-second countdown, everyone plays together. Other players wait for the next adventure.
4. Steer to a marker or tap a route on the phone, then press **A** to lock it. On PC use WASD or arrow keys and **Space**. Each stage allows 45 seconds. Unlocked players receive an automatic random selection at timeout. Choices reveal together. Eliminated heroes become ghosts while survivors continue.
5. Match the winner’s nickname and run number under **Treasure to give**. New runs pay **5 coins total** per finisher. Honor the amount shown for any older run. Select **Given → Mark given** after handing over the coins. All others receive zero. **Clear** hides recent results while retaining outstanding awards. **Kick** removes an abandoned player without an award and is unavailable during crossing. Players can join again after the reset.

Each player has independent routes. Two players taking the same path can get different outcomes. The Wilds have two safe paths out of three, one of the wood and stone bridges holds, and one of the troll, dragon and minotaur stays asleep. The overall chance is `2/3 × 1/2 × 1/3 = 1/9`. The server decides results. There is no digital wallet or payment processor.

## 5. Rehearse the multiplayer server without changing production

Use two PowerShell windows in the project root. **The following dummy credential is for the loopback emulator only.** Keep the address at 127.0.0.1. Use a fresh local storage directory for each automated rehearsal so previous test parties do not fill the seats.

**Terminal A** runs a local copy of the Worker.

```powershell
$demoHash = node -p "require('node:crypto').createHash('sha256').update('a'.repeat(64)).digest('hex')"
$state = Join-Path $env:TEMP ("hoardbound-test-" + [guid]::NewGuid())
npm.cmd run preview -- --var "HOST_HASH:$demoHash" --persist-to "$state"
```

**Terminal B** runs the four-phone check after the emulator reports it is ready on port 8791.

```powershell
npm.cmd run check:local
```

Expect checks for host access, four simultaneous phones, a reconnect, the east display, movement, private locks and simultaneous reveal. The test uses simulated players. Stop Terminal A with Ctrl+C. For a manual rehearsal start Terminal A again with fresh storage, skip the automated check and run this in Terminal B instead.

```powershell
$local = 'http://127.0.0.1:8791'
$ticket = Invoke-RestMethod -Method Post -Uri "$local/issue" -MaximumRedirection 0 -Headers @{Authorization = 'Bearer ' + ('a' * 64)}
Start-Process "$local/open#$ticket"
```

Use [local join](http://127.0.0.1:8791/join), [local east](http://127.0.0.1:8791/right) and [local practice](http://127.0.0.1:8791/practice) on the same computer. Use separate browser profiles for independent players. Physical phones cannot reach your PC through their own loopback address. Use the Cloudflare URLs for the event.

## 6. Publish future updates

**Use `multiplayer-live` for releases.** The branch takes precedence over the older `main` checkout example in the README. Fetch first, review changes, run `npm.cmd test` and exercise multiplayer locally. In GitHub Desktop, confirm the repository and branch, select only intended files, commit and **Push origin**. Verify the commit on [GitHub](https://github.com/krpratamgupta-blip/Hoardbound-Multiplayer/commits/multiplayer-live/). Never force-push a shared branch.

### Check or finish automatic deployment

In Cloudflare, open the existing **hoardbound-multiplayer → Settings → Builds**. If GitHub is disconnected, the owner must approve the integration. Limit installation to **Hoardbound-Multiplayer**. Use these settings and inspect the build log for the intended Git commit.

| Setting | Value |
| --- | --- |
| Repository | `krpratamgupta-blip/Hoardbound-Multiplayer` |
| Production branch | `multiplayer-live` |
| Root | Repository root, where package.json lives |
| Build command | `npm test` |
| Deploy command | `npx wrangler deploy --config cloud/wrangler.jsonc --keep-vars` |
| Other branches | Leave preview builds disabled unless requested |

Keep the existing `HOST_HASH` variable and Durable Object binding. The automatic build must never run the Windows key-generation script. A successful push alone does not establish that deployment worked. Check **Deployments** and the actual site. See [Cloudflare build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and [production branches](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/).

### Manual update with the existing launcher key preserved

If the integration is unavailable and the live host already works, use the login and account check from section 3, then the following block in the same terminal. This path keeps the existing server variables. It does not create a launcher key on a new PC. Use section 3 instead for host recovery.

```powershell
try {
    npm.cmd test
    if ($LASTEXITCODE) { throw 'Tests or build failed' }
    & $cli deploy --config cloud/wrangler.jsonc --keep-vars
    if ($LASTEXITCODE) { throw 'Deployment failed' }
} finally {
    & $cli logout
}
```

After publishing, refresh both screens and phones between parties. Verify the QR opens the controller, an unpaired browser cannot open host controls, the east screen aligns, and the bridge torches render completely. The following read-only check identifies the bridge fix without entering a player or changing results.

```powershell
$base = 'https://hoardbound-multiplayer.krpratamgupta.workers.dev'
foreach ($path in '/right','/watch','/practice') {
    $page = Invoke-WebRequest -UseBasicParsing -Uri ($base + $path)
    "$path HTTP $($page.StatusCode) bridge fix = $($page.Content.Contains('window.drawBridgeLandings='))"
}
```

Expect HTTP 200 and True for all three with this release. A future renderer rename may change this marker. If a release fails, check the build log and last successful Worker version before retrying. Avoid deleting the Worker or its storage. A code rollback does not undo changes to stored game data.

## 7. Server and source map

One Cloudflare Worker serves the website and upgrades same-origin WebSockets. The **BOOTH** binding routes the room to the SQLite-backed Durable Object class **Booth**, named **hoardbound-multiplayer**. It holds party state, secret route draws, results, outstanding awards and host sessions. Keep the Worker, binding, class, room name and existing migration history stable. The production service runs independently of the old PC.

| Files | Responsibility |
| --- | --- |
| `cloud/worker.mjs`, `cloud/wrangler.jsonc` | HTTP routes, host checks, WebSockets, persistence, Worker identity and migrations |
| `cloud/game.mjs`, `cloud/test.mjs`, `cloud/check-local.mjs` | Authoritative party rules, unit checks and four-client rehearsal |
| `cloud/socket.js`, `common.js` | Request transport, shared controls and route coordinates |
| `host.html`, `host.js`, `qr.js` | Operator controls, QR, approvals and awards |
| `controller.html`, `controller.js` | Phone sign-up, joystick, private choice and reconnect |
| `index.html`, `game.js`, `style.css`, `course.js` | Practice rules, screen modes, map rendering, effects and split views |
| `wilds.js`, `chasm.js`, `dragons.js`, `heroes.js`, `sound.js` | Pixel scenery, bridges, monsters, treasure, heroes and synthesized audio |
| `cloud/build.mjs` | Inlines the pages into ignored `cloud/pages.mjs`. Rebuild with `npm.cmd run build` |
| `practice/index.html`, `cloud/practice-worker.mjs` | Separate bundled practice copies. Update both when changing shared artwork. The regular build does not rewrite them |
| `cloud/deploy.ps1`, `cloud/open.ps1`, both CMD launchers | Windows host setup, deployment and pairing |

## 8. Fast troubleshooting

| Symptom | What to check |
| --- | --- |
| Visit opens the nickname form | The browser profile lacks a current game-host session. Use the launcher in section 3. Share only `/join` with players. |
| “No online booth is configured” or host.dat cannot decrypt | Check the Windows account and project folder. A fresh clone requires section 3 to regain hosting access. |
| “Waiting for reconnect” | Reopen Join in the same phone browser with cookies enabled. Check internet and WebSockets. Kick an abandoned seat if needed. |
| Host only shows half the map | Close extra `/right` tabs, wait about five seconds and select **Show full map here**. Use `/watch` for spectators. |
| No command named npm or wrangler | Reopen PowerShell after installing Node. Run `npm.cmd ci` in the project root. Use the local Wrangler path in section 3. |
| Git authentication fails | Sign into GitHub Desktop as a repository writer, select the multiplayer repository and verify `multiplayer-live` before pushing. |
| GitHub changed but the game looks old | Compare the branch commit with the Cloudflare build log. Check the Worker name and deploy command, then refresh every display. |
| Need help from ChatGPT | Share this guide, the commit ID and redacted error text. Keep pairing links, tokens and player information private. |

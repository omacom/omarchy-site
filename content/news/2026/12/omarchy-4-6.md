---
title: Omarchy 4.6 runs your agents on local models
date: 2026-12-02 16:00 -0500
author: DHH
author_url: https://dhh.dk
description: Omarchy 4.6 runs coding agents on local models, makes Fortnite compatible with Secure Boot through systemd-boot, brings a family of Omarchy apps and a dock on every workspace, and speeds up everything from boot to shutdown.
---

Omarchy 4.6 brings open models home. Your coding agents can now run on a model that lives entirely on your own machine, or on another machine on your tailnet, set up right from the agents panel.

Fortnite is now compatible with Omarchy. A new bootloader makes Secure Boot possible. NVIDIA's RTX Spark laptops and the DGX Spark feel right at home. And there are new Omarchy apps for files, media, config, pictures, music, and games, all launched from a new dock on every workspace.

Already on Omarchy? Run _Update > Omarchy_. New machine? [Grab it here](/#install).

## Local models for your agents

Omarchy is the agentic OS, and now the agents don't need the cloud.

Open the agents panel (`Super + Ctrl + X`), hit +, and look under Use a local model. Omarchy lists the open models that fit your exact machine, and marks the one it recommends. Pick one, and it installs, downloads, and starts right there on that screen.

<div class="pair">
<img src="omarchy-4-6-local-models.webp" alt="The Add an agent screen with Nemotron 3.5 Bolt marked Recommended under Use a local model, and Qwen3.8 27B as another choice">
<img src="omarchy-4-6-local-models-download.webp" alt="The same screen with Nemotron 3.5 Bolt downloading at 124 MB/s">
</div>

Every recipe has been measured on real hardware. You see how much memory it takes, how much context you get, and how fast it'll go before you commit. Prefer the terminal? `omarchy models use best text` does the same.

**Start with Inkling 2 Mini.** For most smaller machines, Thinking Machines' Inkling 2 Mini is the place to begin. It runs on AMD and Intel graphics as well as on the Spark, and it's genuinely capable.

It gets even better with all the Omarchy skills behind it. It knows how to make you a theme, a plugin, an app, or a game, and how to fix your system when something breaks.

The rest of the catalog is for bigger machines, and Omarchy only offers what fits yours:

- Qwen3.8 Flash Next, Qwen3.8 27B, and NVIDIA's Nemotron 3.5 Bolt, all with 256K of context.
- Qwen3.6 35B-A3B for Intel Arc B390 laptops with 64GB.
- GLM-5.3 Flash and DeepSeek V4.1 Flash for a pair of cabled DGX Sparks, with up to a million tokens of context.

Every model runs in its own locked-down container with no network access, so the model itself never talks to the internet. It also runs at a lower priority than your desktop, so the rest of the computer stays quick while it thinks.

Got one beefy machine and a few lighter ones? Share a model over Tailscale with the button on its line. Every other Omarchy machine on your tailnet then offers it under _+ > Use a network model_, and uses it as if it were local.

## Pi, Omarchy's agent for local models

Local models open in Pi, Mario Zechner's minimal coding agent. It now ships with Omarchy and updates with it.

It's been made to look the part: borders in your theme's accent, no header, a one-line footer with context use and tokens per second, and a faint Omarchy mark behind a new session.

![Pi in Catppuccin, with the faint Omarchy mark behind a new session and a prompt typed in the editor](omarchy-4-6-pi.webp)

Omarchy gives it web_fetch and web_search tools, and its model picker lists every local and paired model you have.

## One agents panel for everything

The agents panel is now where all of it lives, in one list you can drag into whatever order you like. There's a line for each subscription account, each pay-as-you-go provider, and each local model.

![The agents panel listing three Claude accounts, Gemini, Codex, Fireworks with 30 days of spend, OpenRouter's balance, and DeepSeek V4.1 Flash on a DGX Spark starred as the default](omarchy-4-6-agents-panel.webp){: width="375"}

Adding an agent always starts at +. Claude, Codex, Grok, Gemini, Muse, Cursor, and Copilot are under subscriptions. Fireworks, OpenCode, OpenRouter, DeepSeek, and more are under pay as you go.

Signing in shows the download as it happens, then the browser login, and gives that harness a launcher of its own. Pay-as-you-go providers show your spend over the last 30 days, one bar per day.

From the same panel you can also:

- Star a line to make it your default agent, which `Super + Shift + Ctrl + A` and the Quake console (`Super + ~`) open.
- Use Make something cool to hand your agent a ready-made prompt for a theme, a plugin, an app, or a game.
- Open `~/.agents/AGENTS.md` from the document icon at the top. It's one instructions file that Omarchy links into every harness, so Claude Code, Codex, OpenCode, Pi, and the rest all follow the same rules.
- Add a second Claude or Codex account. Switching moves running Claude sessions along with it, and you can set an alert for when an account is running low.

Coding agents and command-line tools are now regular packages that update with the system. The ones that aren't installed by default are under the new _Install > CLI_ menu.

## Fortnite, Secure Boot, and no more BIOS

Fortnite is now compatible with Omarchy. Install Epic Games from _Install > Gaming_ to get Epic's native Linux launcher, which sets up Proton for you.

![Fortnite's Battle Royale lobby running in a window on the Omarchy desktop](omarchy-4-6-fortnite.webp)

Games from Epic, Heroic, and Lutris are now treated as games by the desktop. They float at their own size, keep the screen awake in fullscreen, and keep the touchpad live while you hold WASD.

**A new bootloader.** What makes it possible is systemd-boot, which new installs on UEFI machines now boot with. It brings Secure Boot with kernels and bootloaders signed by Omarchy, so you never have to make or keep signing keys yourself. The Omarchy kernel is built with what anti-cheat checks for, like IOMMU DMA protection and kernel lockdown.

Already installed? _Update > Secure Bootloader_ moves your machine over, with a trial boot first that falls back to the old bootloader if anything goes wrong. The switch is one-way, and it removes the snapshots taken before it, so make sure you don't need any of them first.

**One trip to the BIOS, for now.** Secure Boot is for x86 machines with a TPM 2.0 chip. Turning it on still takes one trip into your BIOS, to put it in Setup Mode so Omarchy's keys can be added. The [Secure Boot guide](/manual/security/) walks you through it, including suspending BitLocker first if you dual boot Windows.

We're waiting on Microsoft to sign Omarchy's shim. Once they do, that step goes away: machines will boot Omarchy with Secure Boot on, straight from the factory settings, with no BIOS monkeying at all.

**Snapshots at boot.** Hold Space at boot, or pick _System > Snapshots_, to boot an earlier snapshot once. Like it? Make it the system with Restore This Snapshot. Dual booting with Windows works too, with Omarchy's images on their own partition beside Windows.

## NVIDIA RTX Spark and DGX Spark

Omarchy 4.5 shipped the first ARM ISO with preliminary support for NVIDIA's ARM machines. Omarchy 4.6 makes them feel at home.

- The Dell XPS 16 with RTX Spark gets speakers tuned for its woofers, proper stereo, and its haptic touchpad working out of the box.
- The HP OmniBook X 14 with RTX Spark gets both its speakers and its microphones.
- Installing Omarchy or a new kernel on an RTX Spark laptop is much quicker, now that the slow rescue boot image from the bring-up days is gone.

These are also the best machines for local models Omarchy knows. The GPU shares one big pool of memory with the rest of the computer, so models that would never fit on a regular graphics card run right on your lap.

![Two local models on offer: DeepSeek V4.1 Flash on the DGX Spark cph-spark1 at 65 tokens per second with a million tokens of context, and Qwen3.8 27B](omarchy-4-6-spark-models.webp){: width="368"}

NVIDIA's Nemotron 3.5 Bolt is in the catalog just for RTX Spark. On the DGX Spark, memory a model lets go of goes straight back to the system. And cable two DGX Sparks together, and the agents panel offers to set them up to run models across both.

## A dock on every workspace

The dock used to live only on floating workspaces. Now it's on every one.

By default it sits at the bottom of an empty workspace, its icons standing bare on your background.

![The dock on an empty workspace, its icons standing bare on a sunset wallpaper with a deer by a mountain lake](omarchy-4-6-dock.webp)

Open a window, and the icons move onto a glassy shelf.

![The dock on its glassy shelf below Folio and Neovim, once windows are open](omarchy-4-6-dock-windows.webp)

Right-click the apps button to change the dock's position, layout, visibility, or background, or drag it to another edge of the screen. The apps button opens a grid of every app you have, which `Super + Alt + Space` opens too.

New installs pin Folio, the browser, the terminal, your agent, Omacalc, Omawrite, cliamp, and Game Vibes.

## Tiling, refined

Tiling is still the heart of Omarchy, and now the windows that float on top of it are easier to handle.

![Floating windows with titlebars: btop, Omawrite, YouTube, and Folio, each with minimize, maximize, tile, and close buttons](omarchy-4-6-floating-windows.webp)

- Every floating window gets a titlebar, on any workspace. That goes for dialogs, apps that open floating, and anything you pop out with `Super + T`.
- Drag it by the titlebar, and minimize, maximize, or close it with the buttons.
- A new tile button, right beside close, puts the window back into the tiled layout.
- Minimize works on every workspace, and minimized windows wait in the dock.
- Titlebars show just the app's icon, drawn in your icon set.

## Icon sets in your theme's colors

App icons now come as an icon set, picked separately from your theme. The theme supplies the colors the set is drawn in.

- Papercraft, the default, covers about 90 apps, Omarchy's own and everyday ones like Chrome, Slack, Spotify, and the web apps. It redraws them all when you switch themes.
- Arcade draws them as 8-bit pixel art.
- Original gives every app its own icon back.

Pick one from previews under _Appearance > Icons_, or install more from git with _Install > Style > Icons_.

![The apps grid in Tokyo Night, with every installed app drawn in the Papercraft icon set](omarchy-4-6-apps-grid.webp)

## New Omarchy apps

Omarchy 4.6 adds five more of its own apps to the ones 4.5 brought. Like Hype, Signed, and Omawrite, they're built in Qt, keyboard-first, follow your theme and language as you switch, and do one thing well.

### Folio for files

Folio is Omarchy's own file manager. It replaces Nautilus on every install, existing ones included, and `Super + Shift + F` opens it as before.

![Folio in Catppuccin Latte, showing a folder of wallpapers in the column view with a preview of the selected picture](omarchy-4-6-folio.webp)

You get grid, list, and column views, plus a full-size preview on Space for pictures, video, PDFs, and Markdown. Dropbox, Taildrop, LocalSend, and your tailnet machines are all a click away.

Folio also handles the Open and Save dialogs for other apps, so your browser and editor get the same views, sidebar, and keys.

### Omaview for pictures, video, and music

Omaview is Omarchy's own picture viewer and media player, and it replaces imv and mpv. Open a photo, a video, a song, or a whole folder in one window.

![Omaview in Everforest, showing a folder of twelve wallpapers as a grid](omarchy-4-6-omaview.webp)

A folder opens as a grid, where the video under the pointer flips through frames from across the whole clip. Videos get a timeline with preview frames and chapter ticks, plus subtitles and audio tracks by language.

HEIC, AVIF, and JPEG XL open too. Screen recordings and yt-dlp downloads open in Omaview when they finish.

### Plain for config files

New installs open config and text files in Plain: regular keys like `Ctrl + S`, `Ctrl + Z`, and `Ctrl + F`, your theme's colors, and saves that never damage a file.

![Plain in Tokyo Night, editing ~/.config/hypr/hyprland.lua](omarchy-4-6-plain.webp)

Neovim is still installed, and existing installs keep it as their editor. Whatever editor you pick under _Setup > Defaults > Editor_ now opens text files from every app. And Markdown files now open in Omawrite.

### Fantasi makes pictures

Fantasi makes images, video clips, and songs on your own machine with Omarchy's local models. Describe a picture and watch it come to life. Then change it by saying what should change, start from a picture of your own, or combine up to four.

![Fantasi showing a cabin under the northern lights, with a fox and a lighthouse in the history beside it](omarchy-4-6-fantasi.webp)

Everything you make is kept with its prompt in `~/Pictures/Generated` and `~/Music/Generated`. Fantasi is also where you set up, start, stop, update, and remove the image, video, and music models.

### Flowtunes makes music

Flowtunes plays endless music in the genre you pick, made on your own machine by the local music model. Pick Lo-fi, Ambient, Synthwave, Deep House, Techno, Jazz, Classical, or one of the others, and the music never stops.

![Flowtunes playing a lo-fi tune, its shape drawn in dots over an aurora](omarchy-4-6-flowtunes.webp){: width="560"}

The next two tunes are always ready, so a skip never waits. Turn on lyrics and the tunes are sung, in your language.

### Game Vibes

Game Vibes is a little arcade for the games your agent makes, opening full screen with a demoscene cracktro for a menu.

![The Game Vibes cracktro menu in Hackerman, with Cards selected and Checkmate and the other games beside it](omarchy-4-6-gamevibes.webp)

It comes with four games: Checkmate, 3D chess with four sculpted sets; Cards, Klondike solitaire in four card series; Neon Swarm; and Death Wish, a ten-room platformer.

<div class="pair">
<img src="omarchy-4-6-checkmate.webp" alt="Checkmate in Retro 82, with the Midnight Atelier pieces set up on the board">
<img src="omarchy-4-6-cards.webp" alt="Cards in White, with a fresh Klondike deal">
</div>

Make a new one with _Make something cool > Game_ in the agents panel, or install someone else's from git with _Install > Gaming > Game Vibes_, just like a theme.

Then keep working on it live with your agent in Game Vibes' studio. It works with a local model too: ask for a Pong game, and Inkling 2 Mini, running here on a DGX Spark across the tailnet, builds it while the studio counts the time and checks the game as it goes.

![Game Vibes' studio making a Pong game with Inkling 2 Mini on a DGX Spark, the game's making-of screen on the left and the chat on the right](omarchy-4-6-game-vibes-studio.webp)

## A new login and boot

The boot splash that asks for your disk password is now drawn by Omarchy itself, and the login screen is new too. Shutting down fades to the Omarchy mark in your theme's colors.

![The new login screen in Everforest, with the Omarchy logo above the password field](omarchy-4-6-login.webp)

Rather not type a password at all? _Setup > Security > Passwordless Login_ skips the login screen for the next boot, the next three, or always. It skips the lock screen when you wake the machine too.

## Fingerprint setup in one panel

Setting up your fingerprint used to happen in a terminal. Now it's a full-screen panel that tunes in like an old transmission when it opens, and breaks up again once your finger is registered.

<video src="omarchy-4-6-fingerprint.mp4" autoplay muted loop playsinline aria-label="The fingerprint panel in Ristretto tuning in, enrolling a finger, and breaking up again when it's done"></video>

It walks you through enrolling a finger, then sets it up for sudo, password prompts, and the lock screen in one go. Opening the lid wakes the lock screen and the fingerprint reader together.

## Try it live, and a smoother first boot

Boot the ISO and press Space on the welcome screen to try the full Omarchy desktop without touching your disks, on x86 and ARM alike. Your machine's hardware and drivers are set up for the session, so you can test Wi-Fi, sound, themes, and apps for real.

The setup you see the first time a machine boots now looks just like the installer, with the same screens, a language step, and a review at the end. It draws Chinese, Japanese, and Korean properly.

![The first-boot setup screens under the Omarchy logo: the welcome, the keyboard and language steps, a Japanese account step, and the finish](omarchy-4-6-first-boot.webp){: width="640"}

Machines that come with Omarchy can show their maker's branding and agreement there. And Omarchy no longer asks what to call your computer. It names it after you and the hardware, like `dhh-dell-xps14`, and _Setup > Network > Hostname_ changes it.

## Google Chrome is the new default browser

New installs now get Google Chrome instead of Chromium. It opens straight to a browser window, with no welcome screens and Omarchy's extensions already in place.

![Google Chrome on a new install, open on omarchy.org with Omarchy's extensions in the toolbar](omarchy-4-6-chrome.webp)

- It's faster, since Google builds it with profile-guided optimization: Speedometer 32 vs 25 on a Ryzen AI Max+.
- Signing in to sync your bookmarks and passwords just works.
- Netflix and other DRM video finally play.
- New windows open in well under a tenth of a second.
- Video plays and records with hardware acceleration.

Already on Chromium? You'll be offered the switch once, after the update. Ladybird is under _Install > Browser_ for the curious.

Spotify and Netflix ship as default web apps on new installs. If you have the native Spotify client installed, `Super + Shift + M` still opens it.

## Themes that move

Theme intros now ship in their own package, with new ones for Gruvbox, Kanagawa, Lupine, and Solitude. Switching backgrounds plays the new one's intro and slides across every monitor without a black flash.

<video src="omarchy-4-6-last-horizon-intro.mp4" autoplay muted loop playsinline aria-label="The Last Horizon intro, where she opens her eyes"></video>

Eight themes now also have a live background loop that plays in place of the still when animations are on: Catppuccin, Catppuccin Latte, Hackerman, Lumon, Ristretto, Rosé Pine, Vantablack, and White. On battery, they show the still to save power.

## A native screensaver

The screensaver used to run in a terminal on each monitor, and only a keypress would close it.

<video src="omarchy-4-6-screensaver.mp4" autoplay muted loop playsinline aria-label="The native screensaver forming the Omarchy logo out of sparks and cycling through effects"></video>

Now it's a native Wayland screensaver from tobi. It draws across every display at once, and disappears the moment you move the mouse, click, scroll, or press a key.

## New panels

**Displays.** The display panel now shows one monitor at a time, with its own brightness, scale, resolution, and refresh rate. Below that is a map of all your displays at their real relative sizes. Drag one next to another and it snaps into place, right-click to rotate it, or flip the whole setup between Extend and Mirror.

**Power.** The power panel shows your battery's size and health, the last 24 hours, and how long the screen was on, with a battery saver.

<div class="pair">
<img src="omarchy-4-6-display-panel.webp" alt="The display panel in Lumon, with text size and scale for the selected display and a layout map of two displays">
<img src="omarchy-4-6-power-panel.webp" alt="The power panel, with a full battery, its size and health, 24 hours of battery history, screen-on time, and the power profiles">
</div>

Your display choices are now saved per physical monitor, not per port. So when your dock decides your external display is DP-3 today instead of DP-1, it still comes up just the way you left it. The settings that used to live in `~/.config/hypr/monitors.lua` move over to the panel automatically.

There's more:

- A camera panel to tune your webcam's picture.
- A panel for the Shure MV7+ microphone.
- `omarchy network wifi`, `omarchy network ethernet`, and `omarchy bluetooth` for the terminal, and `omarchy rollcall` to check that all your hardware is working.
- GitHub sign-in from _Setup > Git_, with the token page filled in for you.

## Faster everywhere

The desktop now stays smooth under memory pressure. Hyprland and the shell are never swapped out and get priority over apps, and zram is capped at 8 GiB.

![A chart of the worst frame stall under memory pressure: 160 ms before, 17 ms after](omarchy-4-6-frame-stalls.webp)

- Booting no longer waits on the network or the firewall, and the stalls after an update are gone. That saves a second or two on every boot, and NVIDIA machines boot about 1.5 seconds faster again.
- Shutdown and reboot are quicker too, with user services given 2 seconds to stop instead of 5.
- Terminals, Bash, and the session itself start faster, and the background picker opens instantly.
- Machines with 8 GB get their own memory tuning.
- Integrated AMD and Intel GPUs can now use all but 8 GiB of your RAM, not half, which gives local models more room.
- Drives mount with a native automounter, printing starts only when you print, and Omarchy tells you when an app runs out of memory.
- Installs are faster, with hardware packages in one batch and prebuilt drivers in place of compiling them. The ISO is smaller too.

## Snapdragon laptops

Snapdragon support keeps growing fast. These are now set up properly, with disk unlock on the built-in screen and, where needed, working sound and Wi-Fi:

- Microsoft: Surface Laptop 8, Surface Laptop 7 (13.8" and 15"), and Surface Pro 11 (OLED and LCD)
- ASUS: Zenbook A16, Zenbook A14, Zenbook 14, Vivobook S 15 and S 16, and ProArt PZ13
- HP: OmniBook X 14 and OmniBook 3
- Lenovo: IdeaPad Slim 5x and IdeaCentre Mini
- Acer Aspire 16 AI and Samsung Galaxy Book4 Edge 14
- Snapdragon X2 laptops like the Lenovo ThinkPad T14s Gen 7 and the HP OmniBook X16

The Anduril BlueChip is supported too, with a theme of its own.

![The Anduril BlueChip theme on a desktop with Neovim, btop, a terminal, and Folio tiled](omarchy-4-6-bluechip.webp)

Older Snapdragon 8cx, 850, 835, and 7c laptops boot too.

Omarchy also installs a firmware package for each of 33 Snapdragon machines. So a machine that never had Windows on it still gets sound, battery readings, and GPU acceleration.

## More hardware

- NVIDIA machines on the Omarchy kernel now use prebuilt driver modules, so kernel updates no longer stop to compile the driver. NVIDIA laptops get Dynamic Boost.
- Wide-gamut displays like the Pro Display XDR no longer show oversaturated colors on Apple Silicon, and Intel Macs get their FaceTime HD camera.
- The HP ZBook Ultra G3a gets working speakers, microphones, and fingerprint enrollment, and no longer freezes for 80 seconds waking from sleep.
- The HP OmniBook Ultra 14 gets working sound.
- The ASUS Zenbook A16 sleeps reliably again, and the Zenbook 14 gets deep sleep.
- The Raspberry Pi 4 gets Bluetooth and 1440p, ChromeOS laptops like Googlebooks handle their lid, and FocalTech fingerprint readers now work.
- Razer keyboards light up in your theme's colors.

## Omarchy China

Omarchy now has its own edition for China.

![Jade Horse's default background: horses running across a misty green mountain valley under a full moon](omarchy-4-6-jade-horse.webp)

The China ISO:

- Binds Bilibili, Weibo, Qwen, DeepSeek, and Amap to the keys that open YouTube, X, ChatGPT, Grok, and Maps elsewhere.
- Hides the services that can't be reached there.
- Swaps Slack for DingTalk and Cloudflare DNS for AliDNS.
- Downloads Omarchy's own packages, ARM included, from mirrors in China, and points npm, Go, Rust, Python, Ruby, Elixir, and PHP packages at local mirrors too.
- Starts on the Jade Horse theme.

## Changed defaults and hotkeys

- Touchpad gestures are on by default: three fingers left or right switches workspace, up toggles the agent console, and down opens the Omarchy menu. Four fingers left or right moves the window to the next workspace, and down toggles fullscreen. Already set up your own? The update leaves yours alone. Rather not have any? Set `omarchy_default_gestures = false` in `~/.config/hypr/hyprland.lua`.
- `Super + Ctrl + X` opens the agents panel. If you still had it bound to dictation from an older install, the update moves that over so the two don't fire together.
- `Super + Shift + Ctrl + A` opens your default agent. `Super + Shift + A` still opens ChatGPT.
- `Super + Alt + Space` opens the apps grid.
- `Super + L` now cycles tiling, floating, and scrolling layouts in that order, and `Super + P` is gone.
- `Super + Shift + Ctrl + Alt + C` records the screen without audio.
- Hold Alt in the System menu to turn Reboot into Reboot to BIOS.
- _Update > Password_ changes your login and disk passwords together.
- Reset Computer is now _Remove > Factory Reset_, About moved to the System menu, Git setup moved to _Setup > Git_, and Direct Boot is gone.
- New installs get a clear menu bar.
- Notifications stay quiet while a window is fullscreen.
- A closed laptop on external power no longer suspends.
- Variable refresh rate, tearing, and direct scanout are off by default again.
- New installs start the top row of ASUS and Apple-style keyboards on the media keys. Hold Fn for F1 to F12, or run `omarchy device keyboard toprow fnkeys` to make function keys the default. All keyboard settings now live under _Setup > Keyboard_.
- Hotkeys follow your keyboard layout: bindings on / and . work on layouts that need Shift for them, the keybindings menu names keys as they're printed, and holding Right Alt to dictate works on layouts that use it as AltGr.
- The display key (on laptops like the Zenbook A16) cycles the workspace layout, like `Super + L`.
- Papers replaces Evince as the document viewer. Papers doesn't open PostScript or DVI files.
- The iA Writer fonts are no longer installed. Omawrite now uses IBM Plex Mono.
- Moonlight is no longer preinstalled. It's under _Install > Gaming_, and existing installs keep it.

## More features

- Add _Setup > Region_ with Language, Timezone, and a new Formats setting for dates, numbers, money, units, and paper size by [@dhh](https://github.com/dhh) in [#19358](https://github.com/omacom/omarchy/pull/19358)
- Open the manual in your language from _Learn > Omarchy_, and translate what `omarchy update` says, by [@dhh](https://github.com/dhh) in [#19659](https://github.com/omacom/omarchy/pull/19659) and [#19649](https://github.com/omacom/omarchy/pull/19649)
- Add Hex as a local dictation engine next to Superwhisper and Voxtype by [@dhh](https://github.com/dhh) in [#17186](https://github.com/omacom/omarchy/pull/17186)
- Add the Herdr desktop app to _Install > AI_, with your theme and the same keybindings as the terminal herdr, by [@jankeesvw](https://github.com/jankeesvw), [@claytonfaria](https://github.com/claytonfaria) and [@dhh](https://github.com/dhh) in [#17132](https://github.com/omacom/omarchy/pull/17132), [#17118](https://github.com/omacom/omarchy/pull/17118) and [#18073](https://github.com/omacom/omarchy/pull/18073)
- Add Antigravity to _Install > AI_ by [@pranavb](https://github.com/pranavb) in [#19557](https://github.com/omacom/omarchy/pull/19557)
- Add Notion and WeChat to _Install > Service_ by [@dhh](https://github.com/dhh) in [#17557](https://github.com/omacom/omarchy/pull/17557) and [#19654](https://github.com/omacom/omarchy/pull/19654)
- Add MangoHud, Gamescope, and GameMode as Gaming Tools, with controller support for every launcher, by [@dhh](https://github.com/dhh) in [#20586](https://github.com/omacom/omarchy/pull/20586)
- Add Terminal, Browser, and Activity Monitor to the app launcher, and show the focused app's version there, by [@dhh](https://github.com/dhh) in [#18658](https://github.com/omacom/omarchy/pull/18658), [#18764](https://github.com/omacom/omarchy/pull/18764) and [#18647](https://github.com/omacom/omarchy/pull/18647)
- Make Glassy windows apply to every window, terminals and floating workspaces included, by [@dhh](https://github.com/dhh) in [#18186](https://github.com/omacom/omarchy/pull/18186)
- Show Dropbox sync progress and transfer speed in its panel by [@dhh](https://github.com/dhh) in [#18356](https://github.com/omacom/omarchy/pull/18356)
- Show the microphone level on the screen recording indicator by [@jankeesvw](https://github.com/jankeesvw) in [#18359](https://github.com/omacom/omarchy/pull/18359)
- Rename Tailscale connections from the panel, and label them by tailnet, by [@dhh](https://github.com/dhh) in [#18615](https://github.com/omacom/omarchy/pull/18615) and [#18614](https://github.com/omacom/omarchy/pull/18614)
- Show the Wi-Fi password as spaced dots, with a toggle to reveal it, by [@dhh](https://github.com/dhh) in [#19103](https://github.com/omacom/omarchy/pull/19103)
- Show the first update as the bar's update icon instead of a notification by [@dhh](https://github.com/dhh) in [#19644](https://github.com/omacom/omarchy/pull/19644)
- Invite you to set up an agent and fingerprint as soon as you're online, instead of after the first update, by [@dhh](https://github.com/dhh) in [#17628](https://github.com/omacom/omarchy/pull/17628)
- Shake the lock screen's password field on a wrong password by [@jankeesvw](https://github.com/jankeesvw) in [#20682](https://github.com/omacom/omarchy/pull/20682)
- Show which agent a password prompt comes from by [@jankeesvw](https://github.com/jankeesvw) in [#20103](https://github.com/omacom/omarchy/pull/20103)
- Show tooltips on the bar's indicator icons by [@abdulkalam1233](https://github.com/abdulkalam1233) in [#19205](https://github.com/omacom/omarchy/pull/19205)
- Cap large screen recordings at 4K so they play everywhere by [@jorgemanrubia](https://github.com/jorgemanrubia) in [#20105](https://github.com/omacom/omarchy/pull/20105)
- Show the GPU in btop on Apple Silicon by [@maralcbr](https://github.com/maralcbr) in [#21186](https://github.com/omacom/omarchy/pull/21186)
- Pick the global ISO's region from your timezone by [@xdanger](https://github.com/xdanger) in [#20209](https://github.com/omacom/omarchy/pull/20209)
- Use warm amber for the Gruvbox keyboard backlight by [@fldc](https://github.com/fldc) in [#20031](https://github.com/omacom/omarchy/pull/20031)
- Label 5120x2160 ultrawide modes 5K2K by [@JeppeBylov](https://github.com/JeppeBylov) in [#20026](https://github.com/omacom/omarchy/pull/20026)

## Fixes

- Fix desktop apps getting silently killed by giving PipeWire realtime priority through rtkit by [@emirb](https://github.com/emirb) in [#16824](https://github.com/omacom/omarchy/pull/16824)
- Make updates sturdier: fetch the signing keys without public keyservers, restart a stale shell before migrations, and skip the config error banner when Hyprland itself is upgraded, by [@emirb](https://github.com/emirb) and [@dhh](https://github.com/dhh) in [#18508](https://github.com/omacom/omarchy/pull/18508), [#17524](https://github.com/omacom/omarchy/pull/17524) and [#17553](https://github.com/omacom/omarchy/pull/17553)
- Finish `omarchy update` even when an AUR package fails by [@falkoro](https://github.com/falkoro) in [#18279](https://github.com/omacom/omarchy/pull/18279)
- Remove the .NET 9 runtime that broke updates by [@jasasonc](https://github.com/jasasonc) in [#20447](https://github.com/omacom/omarchy/pull/20447)
- Stop boots freezing after a correct disk password by [@emirb](https://github.com/emirb) in [#20909](https://github.com/omacom/omarchy/pull/20909)
- Retry mounting drives that were just unlocked by [@jasasonc](https://github.com/jasasonc) in [#21151](https://github.com/omacom/omarchy/pull/21151)
- Keep terminals alive when something inside them runs out of memory by [@birkskyum](https://github.com/birkskyum) in [#21315](https://github.com/omacom/omarchy/pull/21315)
- Keep the agent usage refresh from stuttering games by [@itstxl](https://github.com/itstxl) and [@eisen0419](https://github.com/eisen0419) in [#19831](https://github.com/omacom/omarchy/pull/19831) and [#19026](https://github.com/omacom/omarchy/pull/19026)
- Let browsers and Steam keep the screen awake by [@emirb](https://github.com/emirb) in [#20606](https://github.com/omacom/omarchy/pull/20606)
- Mute Hyprland's system bell so terminals stop chiming by [@dhh](https://github.com/dhh) and [@alexissan](https://github.com/alexissan) in [#17152](https://github.com/omacom/omarchy/pull/17152) and [#18047](https://github.com/omacom/omarchy/pull/18047)
- Turn off animations when Hyprland renders on the CPU by [@scottjones](https://github.com/scottjones) in [#17035](https://github.com/omacom/omarchy/pull/17035)
- Keep hibernation available while Bitwarden runs on encrypted installs by [@birkskyum](https://github.com/birkskyum) in [#16212](https://github.com/omacom/omarchy/pull/16212)
- Show Wi-Fi signal bars that agree with each other by [@emirb](https://github.com/emirb) in [#18091](https://github.com/omacom/omarchy/pull/18091)
- Refresh the weather and update status as soon as the network comes online by [@dhh](https://github.com/dhh) in [#18083](https://github.com/omacom/omarchy/pull/18083)
- Fix the weather forecast being refused by Open-Meteo by [@AnPod](https://github.com/AnPod) in [#19133](https://github.com/omacom/omarchy/pull/19133)
- Bind the Quake console to the key above Tab on every layout by [@AnPod](https://github.com/AnPod) in [#17708](https://github.com/omacom/omarchy/pull/17708)
- Keep the lock screen dark after a media key wakes it by [@raffsmagic](https://github.com/raffsmagic) in [#18595](https://github.com/omacom/omarchy/pull/18595)
- Recover the login screen after sleep when no local session exists by [@Sebo1411](https://github.com/Sebo1411) in [#19273](https://github.com/omacom/omarchy/pull/19273)
- Warn about low battery even when a weak charger is plugged in by [@sanjyay](https://github.com/sanjyay) in [#11161](https://github.com/omacom/omarchy/pull/11161)
- Re-arm idle timers after changing them by [@rookepoole](https://github.com/rookepoole) in [#9570](https://github.com/omacom/omarchy/pull/9570)
- Leave unplugged microphones out of the audio panel by [@jasasonc](https://github.com/jasasonc) in [#18725](https://github.com/omacom/omarchy/pull/18725)
- Install Ghostscript so driverless printers print again by [@jasasonc](https://github.com/jasasonc) in [#18472](https://github.com/omacom/omarchy/pull/18472)
- Snap a screenshot click on any monitor, not only the focused one, by [@falkoro](https://github.com/falkoro) in [#19030](https://github.com/omacom/omarchy/pull/19030)
- Keep the charging icon steady right after plugging in by [@fidecastro](https://github.com/fidecastro) in [#19046](https://github.com/omacom/omarchy/pull/19046)
- Force the GL renderer for GTK4 apps on NVIDIA by [@gladimdim](https://github.com/gladimdim) in [#9814](https://github.com/omacom/omarchy/pull/9814)
- Avoid GPU hangs on AMD Baffin cards during screen recording by [@andrewrbrady](https://github.com/andrewrbrady) in [#10125](https://github.com/omacom/omarchy/pull/10125)
- Make Wine tray icons respond to double-click and right-click by [@ryanrhughes](https://github.com/ryanrhughes) in [#18597](https://github.com/omacom/omarchy/pull/18597)
- Fix GPU hangs on the MacBookPro16,1 by [@jonreyna](https://github.com/jonreyna) in [#20856](https://github.com/omacom/omarchy/pull/20856)
- Fix the HP OmniBook X 14's speakers by [@kk1987](https://github.com/kk1987) in [#17664](https://github.com/omacom/omarchy/pull/17664)
- Turn on Panel Self Refresh for the Surface Pro 11 OLED by [@turbineBMW](https://github.com/turbineBMW) in [#20477](https://github.com/omacom/omarchy/pull/20477)
- Quiet the fans on T2 Macs, and tune the Zenbook 14's speakers, by [@emirb](https://github.com/emirb) in [#21316](https://github.com/omacom/omarchy/pull/21316) and [#20541](https://github.com/omacom/omarchy/pull/20541)
- Fix ukify signing and stale boot defaults by [@stphliyz-lgtm](https://github.com/stphliyz-lgtm) in [#21084](https://github.com/omacom/omarchy/pull/21084) and [#21087](https://github.com/omacom/omarchy/pull/21087)
- Tidy up help, usage, and exit codes across a dozen commands by [@ThePrimeagen](https://github.com/ThePrimeagen) in [#18790](https://github.com/omacom/omarchy/pull/18790), [#18792](https://github.com/omacom/omarchy/pull/18792), [#18794](https://github.com/omacom/omarchy/pull/18794), [#18797](https://github.com/omacom/omarchy/pull/18797), [#18806](https://github.com/omacom/omarchy/pull/18806), [#18815](https://github.com/omacom/omarchy/pull/18815) and [#18819](https://github.com/omacom/omarchy/pull/18819)

**Full Changelog**: [v4.5.0 to v4.6.0](https://github.com/omacom/omarchy/compare/v4.5.0...v4.6.0)

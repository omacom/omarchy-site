---
title: Omarchy 4.6 runs local models, Fortnite, RTX Sparks, Snapdragons, China
date: 2026-12-02 16:00 -0500
author: DHH
author_url: https://dhh.dk
description: Omarchy 4.6 runs coding agents on local models, makes Fortnite compatible, fully supports NVIDIA RTX Spark laptops, makes more Snapdragon machines just work, and adds a China edition, new Omarchy apps, and a dock on every workspace.
---

Omarchy 4.6 brings open models home. Your coding agents can now run on a model that lives entirely on your own machine, or on another machine on your tailnet, set up right from the agents panel.

Fortnite is now compatible with Omarchy. A new bootloader makes Secure Boot possible. NVIDIA's RTX Spark laptops and the DGX Spark feel right at home. And there are new Omarchy apps for files, media, config, pictures, music, and games, all launched from a new dock on every workspace.

That's over 1,000 pull requests merged from more than 60 contributors, in just the four weeks since 4.5.0.

> **This is release candidate 3.** Help us test it, and please [report any issues](https://github.com/omacom/omarchy/issues) you run into.

Grab an ISO. Each one has its SHA256 below it:

- [Omarchy 4.6.0 RC3 for x86](https://iso.omarchy.org/omarchy-4.6.0-rc3-x86.iso)<br>
  `e130b4283a66de76da2bfc2afb2e91cd056d32af310f3dbdd553899fc03aee42`
- [Omarchy 4.6.0 RC3 for ARM](https://iso.omarchy.org/omarchy-4.6.0-rc3-aarch64.iso)<br>
  `bf2e5d090e3667e7d9ff90ed507062f59ae54751fb3b5751dbd02722022d4e1a`
- [Omarchy 4.6.0 RC3 for Snapdragon](https://iso.omarchy.org/omarchy-4.6.0-rc3-snapdragon.iso)<br>
  `34ed7b19d67711c27636358a7bc7d1c5eee3a3c1571616809b7225b767b15c10`

And the China editions:

- [Omarchy China 4.6.0 RC3 for x86](https://iso.omarchy.cn/omarchy-cn-4.6.0-rc3-x86.iso)<br>
  `cdc6b11bcb16bd97f586684ce5b3c4ba6018353f2aadac069362f0b13a7f1588`
- [Omarchy China 4.6.0 RC3 for ARM](https://iso.omarchy.cn/omarchy-cn-4.6.0-rc3-aarch64.iso)<br>
  `cc02915509872143d3f59716f4e6f966eed9ed84699945f44b7e6ef6eeb6eb41`
- [Omarchy China 4.6.0 RC3 for Snapdragon](https://iso.omarchy.cn/omarchy-cn-4.6.0-rc3-snapdragon.iso)<br>
  `d0d160742acabd504b1d3e3e5ab9f2fda8de9ddaeb5ff7fa08e0537ac3eccf63`

Already on Omarchy? Pick _Update > Channel > RC_ to get the release candidate.

## Local models for your agents

Omarchy is the agentic OS, and now the agents don't need the cloud.

Open the agents panel (`Super + Ctrl + X`), hit +, and look under Use a local model. Omarchy lists the open models that fit your exact machine, and marks the one it recommends. Pick one, and it installs, downloads, and starts right there on that screen.

<div class="pair">
<img src="omarchy-4-6-local-models.webp" alt="The agents panel on a new install, with Inkling 2 Mini marked Recommended under Use a local model at 31 GiB of memory, 62 tokens per second, and 256K of context, and Qwen3.8 27B as another choice">
<img src="omarchy-4-6-agents-panel.webp" alt="The everyday agents panel mixing cloud and local: Fireworks with 30 days of spend, Grok and Muse with their session and weekly limits, and Inkling 2 Mini running locally and starred as the default">
</div>

Once it's running, a local model sits in the agents panel right next to your cloud subscriptions, and you can star it as your default.

**Start with Inkling 2 Mini.** Thinking Machines' Inkling 2 Mini is what Omarchy recommends on most machines, from a 32 GB laptop with AMD or Intel graphics up to a 64 GB RTX Spark. It's genuinely capable, and fast.

It gets even better with all the Omarchy skills behind it. It knows how to make you a theme, a plugin, an app, or a game, and how to fix your system when something breaks.

There's more in the catalog, and Omarchy only offers what fits your machine:

- Qwen3.8 27B, as a second choice on 64 GB machines.
- Qwen3.8 Flash Next, which leads on machines with 128 GB.
- DeepSeek V4.1 Flash and GLM-5.3 Flash for a pair of cabled DGX Sparks, with up to a million tokens of context.

Got one beefy machine and a few lighter ones? Share a model over Tailscale with the button on its line. Every other Omarchy machine on your tailnet then offers it under _+ > Use a network model_, and uses it as if it were local.

## Fortnite, Secure Boot, and no more BIOS

Fortnite is now compatible with Omarchy. Install Epic Games from _Install > Gaming_ to get Epic's native Linux launcher, which sets up Proton for you.

![Fortnite's Battle Royale lobby running in a window on the Omarchy desktop](omarchy-4-6-fortnite.webp)

**A new bootloader.** What makes it possible is systemd-boot, which new installs on UEFI machines now boot with. It brings Secure Boot with kernels and bootloaders signed by Omarchy. The Omarchy kernel is built with what anti-cheat checks for, like IOMMU DMA protection and kernel lockdown.

Already installed? _Update > Secure Bootloader_ moves your machine over, with a trial boot first that falls back to the old bootloader if anything goes wrong. The switch is one-way, and it removes the snapshots taken before it, so make sure you don't need any of them first.

**Clear the keys once, for now.** Secure Boot is for x86 machines with a TPM 2.0 chip. For now, turning it on means going into your BIOS once to clear its Secure Boot keys, then running `sudo omarchy-boot-secure enable` to add Omarchy's. The [Secure Boot guide](https://github.com/omacom/omarchy/blob/quattro/manual/48-security.md#secure-boot) has the steps for your machine.

We will be submitting our shim to Microsoft for signing shortly, and once that's done, it'll work with secure boot out of the box, no BIOS monkeying required.

**Snapshots at boot.** Hold Space at boot, or pick _System > Snapshots_, to boot an earlier snapshot once. Like it? Make it the system with Restore This Snapshot.

## NVIDIA RTX Spark and DGX Spark

Omarchy 4.6 now has full and official support for two RTX Spark laptops: the [ASUS ProArt P14](https://eshop.asus.com/us/31148-us-cnf-auto.html) and the [Dell XPS 16 Creator Edition](https://www.dell.com/en-us/shop/laptop-computers/spd/xps16dx16263). We will be working with the remaining vendors of RTX Sparks to offer similar verification.

**Models tuned to your memory.** On these machines the GPU shares one big pool of memory with the rest of the computer, so the models Omarchy offers depend on how much RAM you bought. Each pick was measured on the real laptop:

- With 64 GB, Inkling 2 Mini is the recommendation. On the XPS 16 it loads in 33 GiB and writes 78 tokens per second, with 256K of context.
- With 128 GB, Qwen3.8 Flash Next takes the lead. On the ProArt P14 it loads in 82 GiB and writes 94 tokens per second, with 256K of context.

**And the DGX Spark.** It's not just a box for models: the DGX Spark runs the full Omarchy desktop, so it can be your everyday computer too. Memory a model lets go of now goes straight back to the system. Cable two DGX Sparks together, and the agents panel offers to set them up to run DeepSeek V4.1 Flash across both, with a million tokens of context.

## A dock on every workspace

The dock used to live only on floating workspaces, now tiling can do it too. Beautifully integrated with the new icons to fit the backgrounds. And to go glassy automatically when visibility demands it.

![The dock on an empty workspace, its icons standing bare on a sunset wallpaper with a deer by a mountain lake](omarchy-4-6-dock.webp)

Open a window, and the icons move onto a glassy shelf.

![The dock on its glassy shelf below Folio and Neovim, once windows are open](omarchy-4-6-dock-windows.webp)

Right-click the apps button to change the dock's position, layout, visibility, or background, or drag it to another edge of the screen. The apps button opens a grid of every app you have, which `Super + Alt + Space` opens too.

## Tiling, refined

Tiling is still the heart of Omarchy, and now the windows that float on top of it are easier to handle.

![Floating windows with titlebars: btop, Omawrite, YouTube, and Folio, each with minimize, maximize, tile, and close buttons](omarchy-4-6-floating-windows.webp)

Every floating window gets a titlebar, on any workspace. That goes for dialogs, apps that open floating, and anything you pop out with `Super + T`.

## Icon sets in your theme's colors

App icons now come as an icon set, picked separately from your theme. The theme supplies the colors the set is drawn in.

Pick one from previews under _Appearance > Icons_, or install more from git with _Install > Style > Icons_.

![The apps grid in Last Horizon, with every installed app drawn in the Papercraft icon set in the theme's colors](omarchy-4-6-apps-grid.webp)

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

### Plain for config files

New installs open config and text files in Plain: regular keys like `Ctrl + S`, `Ctrl + Z`, and `Ctrl + F`, your theme's colors, and saves that never damage a file.

![Plain in Gruvbox, editing ~/.config/hypr/hyprland.lua with the folder's other config files in the sidebar](omarchy-4-6-plain.webp)

Neovim is still installed, and existing installs keep it as their editor. Whatever editor you pick under _Setup > Defaults > Editor_ now opens text files from every app. And Markdown files now open in Omawrite.

### Fantasi makes your images, videos, and music ideas come to life

Fantasi makes images, video clips, and songs on your own machine with Omarchy's local models. Describe a picture and watch it appear. Then change it by saying what should change, start from a picture of your own, or combine up to four.

![Fantasi showing a cabin under the northern lights, with a fox and a lighthouse in the history beside it](omarchy-4-6-fantasi.webp)

It runs on the same local models as your agents, and Omarchy offers the ones your machine has the memory for:

- Pictures: FLUX.2 Klein 4B needs 12 GiB, and Z-Image Turbo 15 GiB.
- Video: MiniMax H3 needs 25 GiB, so it's for machines with 64 GB.
- Music: ACE-Step 1.5 Turbo needs 8 GiB, as does Stable Audio 3 on NVIDIA machines.

### Flowtunes makes music

Flowtunes plays endless music in the genre you pick, made on your own machine by the local music model. Pick Lo-fi, Ambient, Synthwave, Deep House, Techno, Jazz, Classical, or one of the others, and the music never stops.

![Flowtunes playing a lo-fi tune, its shape drawn in dots over an aurora](omarchy-4-6-flowtunes.webp)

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

![The new login screen in three themes, Rosé Pine, Ristretto, and Nord, each with the Omarchy logo above the password field](omarchy-4-6-login.webp)

Running a server, or a machine in a secure location? _Setup > Security > Passwordless Login_ boots an encrypted machine straight to the desktop, with no password to type, for the next boot, the next three, or always. It replaces installing without encryption: every install is encrypted now, and you decide where it's safe to skip the prompt.

## Fingerprint setup in one panel

Setting up your fingerprint used to happen in a terminal. Now it's a full-screen panel that tunes in like an old transmission when it opens, and breaks up again once your finger is registered.

<video src="omarchy-4-6-fingerprint.mp4" autoplay muted loop playsinline aria-label="The fingerprint panel in Ristretto tuning in, enrolling a finger, and breaking up again when it's done"></video>

## Installations that can match an F1 pitstop

The record for a full Omarchy 4.5 install was 7 seconds. On fast hardware, 4.6 does it in 2.51.

![The installer's final screen: Installed Omarchy in 2.51s, You can now remove the install medium, and a Reboot Now button](omarchy-4-6-installed.webp)

**Try before you install.** Boot the ISO and press Space on the welcome screen to try the full Omarchy desktop without touching your disks, on x86 and ARM alike. Your machine's hardware and drivers are set up for the session, so you can test Wi-Fi, sound, themes, and apps for real.

## Omarchy China

Omarchy now has its own edition for China.

![Jade Horse's default background: horses running across a misty green mountain valley under a full moon](omarchy-4-6-jade-horse.webp)

The China ISO:

- Binds Bilibili, Weibo, Qwen, DeepSeek, and Amap to the keys that open YouTube, X, ChatGPT, Grok, and Maps elsewhere.
- Hides the services that can't be reached there.
- Swaps Slack for DingTalk and Cloudflare DNS for AliDNS.
- Downloads Omarchy's own packages, ARM included, from mirrors in China, and points npm, Go, Rust, Python, Ruby, Elixir, and PHP packages at local mirrors too.
- Starts on the Jade Horse theme.

Already installed? _Setup > Region > Edition_ switches a machine between the China and global editions, without reinstalling.

## Google Chrome is the new default browser

New installs now get Google Chrome instead of Chromium. It opens straight to a browser window, with no welcome screens and Omarchy's extensions already in place.

![Google Chrome on a new install, open on omarchy.org with Omarchy's extensions in the toolbar](omarchy-4-6-chrome.webp)

- It's faster, since Google builds it with profile-guided optimization: Speedometer 32 vs 25 on a Ryzen AI Max+.
- Signing in to sync your bookmarks and passwords just works.
- Netflix and other DRM video finally play.
- New windows open in well under a tenth of a second.
- Video plays and records with hardware acceleration.

Already on Chromium? You'll be offered the switch once, after the update. Ladybird is under _Install > Browser_ for the curious.

## Themes that move

Theme intros now ship in their own package, with new ones for Gruvbox, Kanagawa, Lupine, and Solitude. Switching backgrounds plays the new one's intro and slides across every monitor without a black flash.

<video src="omarchy-4-6-last-horizon-intro.mp4" autoplay muted loop playsinline aria-label="The Last Horizon intro, where she opens her eyes"></video>

Eight themes now also have a live background loop that plays in place of the still when animations are on: Catppuccin, Catppuccin Latte, Hackerman, Lumon, Ristretto, Rosé Pine, Vantablack, and White. On battery, they show the still to save power.

<video src="omarchy-4-6-catppuccin-loop.mp4" autoplay muted loop playsinline aria-label="Catppuccin's live background loop"></video>

## New panels

**Displays.** The display panel now shows one monitor at a time, with its own brightness, scale, resolution, and refresh rate. Below that is a map of all your displays at their real relative sizes. Drag one next to another and it snaps into place, right-click to rotate it, or flip the whole setup between Extend and Mirror.

**Power.** The power panel shows your battery's size and health, the last 24 hours, and how long the screen was on, with a battery saver. It also shows how much battery the last sleep used. On supported laptops, it sets a charge limit too, with a top-up to 100% for when you travel.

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

Snapdragon laptops are great Omarchy machines now, and more of them just work with every release.

The ASUS Zenbook A14 and Zenbook A16 are our flagship integrations. Install Omarchy on either, and everything works from the first boot.

The Lenovo Yoga Slim 7x is right behind them, now with reliable sleep and hibernation.

These just work too:

- ASUS: Zenbook 14, Vivobook S 15 and S 16, and ProArt PZ13
- Lenovo: IdeaPad Slim 5x and IdeaCentre Mini
- Microsoft: Surface Laptop 8, Surface Laptop 7 (13.8" and 15"), and Surface Pro 11 (OLED and LCD)
- HP: OmniBook X 14 and OmniBook 3
- Acer Aspire 16 AI and Samsung Galaxy Book4 Edge 14
- Snapdragon X2 laptops like the Lenovo ThinkPad T14s Gen 7 and the HP OmniBook X16

The Anduril BlueChip is supported too.

Older Snapdragon 8cx, 850, 835, and 7c laptops boot too.

Omarchy also installs a firmware package for each of 33 Snapdragon machines. So a machine that never had Windows on it still gets sound, battery readings, and GPU acceleration.

## More hardware

- NVIDIA machines on the Omarchy kernel now use prebuilt driver modules, so kernel updates no longer stop to compile the driver. NVIDIA laptops get Dynamic Boost.
- Apple Silicon Macs can now pick the stable channel under _Update > Channel_, and Omarchy ships its own builds of the Mac support packages.
- Wide-gamut displays like the Pro Display XDR no longer show oversaturated colors on Apple Silicon, and Intel Macs get their FaceTime HD camera.
- The HP ZBook Ultra G3a gets working speakers, microphones, and fingerprint enrollment, and no longer freezes for 80 seconds waking from sleep.
- The HP OmniBook Ultra 14 gets working sound.
- The ASUS Zenbook A16 sleeps reliably again, and the Zenbook 14 gets deep sleep.
- The Raspberry Pi 4 gets Bluetooth and 1440p, ChromeOS laptops like Googlebooks handle their lid, and FocalTech fingerprint readers now work.
- Razer keyboards light up in your theme's colors.

## Changed defaults and hotkeys

- Touchpad gestures are on by default: three fingers left or right switches workspace, up toggles the agent console, and down opens the Omarchy menu. Four fingers left or right moves the window to the next workspace, and down toggles fullscreen. Already set up your own? The update leaves yours alone. Rather not have any? Set `omarchy_default_gestures = false` in `~/.config/hypr/hyprland.lua`.
- `Super + Ctrl + X` opens the agents panel. If you still had it bound to dictation from an older install, the update moves that over so the two don't fire together.
- `Super + Shift + Ctrl + A` opens your default agent.
- `Super + Alt + Space` opens the apps grid.
- `Super + L` now cycles tiling, floating, and scrolling layouts in that order, and `Super + P` is gone.
- `Super + Shift + Ctrl + Alt + C` records the screen without audio.
- Hold Alt in the System menu to turn Reboot into Reboot to BIOS.
- _Update > Password_ changes your login and disk passwords together.
- New installs get a clear menu bar.
- Notifications stay quiet while a window is fullscreen.
- A closed laptop on external power no longer suspends.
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
- Pick the global ISO's region from your timezone by [@xdanger](https://github.com/xdanger) in [#20209](https://github.com/omacom/omarchy/pull/20209)
- Open a terminal in the folder you're viewing in Folio by [@dhh](https://github.com/dhh) in [#18459](https://github.com/omacom/omarchy/pull/18459)
- Use the system title bar in Chrome and other Chromium browsers, so floating browser windows get Omarchy's controls by [@dhh](https://github.com/dhh) in [#20557](https://github.com/omacom/omarchy/pull/20557), [#20642](https://github.com/omacom/omarchy/pull/20642) and [#20776](https://github.com/omacom/omarchy/pull/20776)
- Adjust the keyboard backlight with Ctrl and the display brightness keys on keyboards without backlight keys by [@ludagoo](https://github.com/ludagoo) in [#16650](https://github.com/omacom/omarchy/pull/16650)
- Adjust webcam picture settings and the Shure MV7+'s onboard effects from the terminal by [@dhh](https://github.com/dhh) in [#20311](https://github.com/omacom/omarchy/pull/20311) and [#20319](https://github.com/omacom/omarchy/pull/20319)
- Show one progress bar for yt-dlp downloads, and say why one failed by [@dhh](https://github.com/dhh) in [#18648](https://github.com/omacom/omarchy/pull/18648) and [#19883](https://github.com/omacom/omarchy/pull/19883)
- Set up hibernation on supported ARM machines without an experimental flag by [@birkskyum](https://github.com/birkskyum) in [#20076](https://github.com/omacom/omarchy/pull/20076)
- Save power on Intel laptops with intel-lpmd on Meteor Lake, Arrow Lake-U, and Wildcat Lake, and Wi-Fi power save on Meteor Lake, by [@dhh](https://github.com/dhh) in [#20393](https://github.com/omacom/omarchy/pull/20393), [#20397](https://github.com/omacom/omarchy/pull/20397) and [#20394](https://github.com/omacom/omarchy/pull/20394)
- Get browser updates as soon as they're out: the Omarchy package repository now updates browsers immediately

## Apple Silicon improvements

Apple Silicon Macs move to Linux 7.3 on a new foundation, and existing installs upgrade in place.

- Every M1, M2, and M3 Mac, along with the MacBook Neo, is tested with native display and GPU support on by default.
- Steam and x86 apps run directly, with no virtual machine to start first.
- Wide-gamut screens like the Pro Display XDR and the MacBook's Liquid Retina XDR show colors as intended instead of oversaturated.
- The bar clears the notch on the 14-inch and 16-inch MacBook Pro, and external displays work from the first boot.
- Touch ID re-arms after a password prompt, in the terminal, in system prompts, and on the login screen.
- Headset microphones work on supported MacBooks.
- btop shows GPU usage and temperatures.
- Macs start faster.
- Get the macOS installer with `brew install omacom/mac/omarchy`.
- The installer downloads over hotspots and metered networks, and no longer fails at "Writing boot files". A partial install can always be removed under _Installation > Remove Omarchy_.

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
- Finish the upgrade without a file conflict between Nautilus and Folio, and keep Nautilus if another installed app still needs it by [@kairosci](https://github.com/kairosci) and [@emirb](https://github.com/emirb) in [#19978](https://github.com/omacom/omarchy/pull/19978) and [#20075](https://github.com/omacom/omarchy/pull/20075)
- Stop push-to-talk dictation when you release the key after a quick tap or a display reload by [@ryanrhughes](https://github.com/ryanrhughes) and [@seawolf-seno](https://github.com/seawolf-seno) in [#17827](https://github.com/omacom/omarchy/pull/17827) and [#19379](https://github.com/omacom/omarchy/pull/19379)
- Recover workspaces left behind by a disconnected monitor, and open desktop overlays on the focused monitor by [@omarchybot](https://github.com/omarchybot) and [@emirb](https://github.com/emirb) in [#20185](https://github.com/omacom/omarchy/pull/20185) and [#20622](https://github.com/omacom/omarchy/pull/20622)
- Fix joining new password-protected Wi-Fi networks when saving the connection blocked it by [@emirb](https://github.com/emirb) in [#20351](https://github.com/omacom/omarchy/pull/20351)
- Stop horizontal lines from glitching across the HP ZBook Ultra G3a's display by [@dhh](https://github.com/dhh) in [#19697](https://github.com/omacom/omarchy/pull/19697) and [#19761](https://github.com/omacom/omarchy/pull/19761)
- Make Battle.net match the display's scale by [@ryanrhughes](https://github.com/ryanrhughes) in [#17418](https://github.com/omacom/omarchy/pull/17418) and [#18286](https://github.com/omacom/omarchy/pull/18286)
- Restore Omarchy's bundled extensions when switching to another Chromium-based browser by [@dhh](https://github.com/dhh) in [#18735](https://github.com/omacom/omarchy/pull/18735)
- Release the update lock if you close the update terminal while it's waiting for input by [@shbernal](https://github.com/shbernal) in [#16045](https://github.com/omacom/omarchy/pull/16045)
- Let fullscreen screen recordings use the system picker when you've enabled it by [@Literato2](https://github.com/Literato2) in [#7188](https://github.com/omacom/omarchy/pull/7188)
- Stop screen recordings cleanly on a still screen with the fallback recorder by [@omarchybot](https://github.com/omarchybot) in [#18551](https://github.com/omacom/omarchy/pull/18551)
- Keep webcams available in Chromium-based browsers on Snapdragon laptops by [@birkskyum](https://github.com/birkskyum) in [#19498](https://github.com/omacom/omarchy/pull/19498)
- Make the touchscreen toggle control the real touch input on Surface devices by [@FoxesRCool1](https://github.com/FoxesRCool1) in [#19764](https://github.com/omacom/omarchy/pull/19764)
- Stop World Clock from crashing the desktop shell when it loads avatars by [@emirb](https://github.com/emirb) in [#21000](https://github.com/omacom/omarchy/pull/21000)
- Add a shell plugin without closing open panels or blanking the wallpaper by [@dhh](https://github.com/dhh) in [#18198](https://github.com/omacom/omarchy/pull/18198)
- Bring the window a notification opens to the front when you click it by [@dhh](https://github.com/dhh) in [#21125](https://github.com/omacom/omarchy/pull/21125)
- Shut down MediaTek MT7925 Bluetooth cleanly when powering off or restarting by [@dhh](https://github.com/dhh) in [#19939](https://github.com/omacom/omarchy/pull/19939)
- Cap large screen recordings at 4K so they play everywhere by [@jorgemanrubia](https://github.com/jorgemanrubia) in [#20105](https://github.com/omacom/omarchy/pull/20105)
- Show the GPU in btop on Apple Silicon by [@maralcbr](https://github.com/maralcbr) in [#21186](https://github.com/omacom/omarchy/pull/21186)
- Use warm amber for the Gruvbox keyboard backlight by [@fldc](https://github.com/fldc) in [#20031](https://github.com/omacom/omarchy/pull/20031)
- Label 5120x2160 ultrawide modes 5K2K by [@JeppeBylov](https://github.com/JeppeBylov) in [#20026](https://github.com/omacom/omarchy/pull/20026)
- Keep visible tiled windows in place when you switch a workspace to floating by [@dhh](https://github.com/dhh) in [#20795](https://github.com/omacom/omarchy/pull/20795)
- Let the bundled Game Vibes games run offline by [@dhh](https://github.com/dhh) in [#19669](https://github.com/omacom/omarchy/pull/19669)
- Improve the built-in speaker sound on the Flower Sakura by [@dhh](https://github.com/dhh) in [#20272](https://github.com/omacom/omarchy/pull/20272)

**Full Changelog**: [v4.5.0 to v4.6.0](https://github.com/omacom/omarchy/compare/v4.5.0...v4.6.0)

---
layout: home

hero:
  name: TomYum
  text: An osu! server in C#
  tagline: osu!lazer, osu!stable and builds back to 2008 on one server, with ppy's website next to it. Open source under the MIT licence. It's what somtum.fun runs on.
  image:
    light: /logo.png
    dark: /logo-dark.png
    alt: TomYum
  actions:
    - theme: brand
      text: What is TomYum?
      link: /guide/introduction
    - theme: alt
      text: Try it on your computer
      link: /guide/local-testing
    - theme: alt
      text: Write a plugin
      link: /develop/plugins

features:
  - title: One account, every client
    details: Players log in with the same account from osu!lazer, today's osu!stable and old builds, and share leaderboards, chat and friends.
  - title: The real website
    details: ppy's osu-web runs alongside on the same database, so profiles, rankings, the forum and beatmap pages work like on osu.ppy.sh.
  - title: Install in one command
    details: setup.sh builds and starts everything with Docker Compose behind a Cloudflare Tunnel. No open web ports on your machine.
  - title: Plugins in C#
    details: Add commands, HTTP pages and reactions to game events without forking the server. A plugin can be a single .cs file.
---

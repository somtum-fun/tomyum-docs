import { defineConfig } from 'vitepress'

// The docs for TomYum-OSS, served at docs.somtum.fun. Links stay relative, so nothing else here names the host.
// Pages linked from outside (the OSS README, setup.sh, the compose file) keep their paths: guide/production,
// guide/domains, guide/domain-setup, guide/local-testing, guide/osu-web, clients/*, operations/plugins,
// operations/backups, reference/configuration, reference/roadmap, features/custom-beatmaps, features/custom-rulesets.
export default defineConfig({
  title: 'TomYum',
  description: 'How to run TomYum-OSS, an osu! server written in C# for osu!lazer, osu!stable and old clients, and how to extend it.',
  lang: 'en-GB',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: 'https://docs.somtum.fun' },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
  ],
  themeConfig: {
    logo: { light: '/logo.png', dark: '/logo-dark.png', alt: 'TomYum' },
    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Plugins', link: '/develop/plugins' },
      { text: 'Configuration', link: '/reference/configuration' },
      { text: 'Changelog', link: 'https://github.com/somtum-fun/TomYum-OSS/blob/main/CHANGELOG.md' },
    ],
    sidebar: [
      {
        text: 'Start here',
        items: [
          { text: 'What is TomYum?', link: '/guide/introduction' },
          { text: 'What you need', link: '/guide/requirements' },
          { text: 'Try it on your computer', link: '/guide/local-testing' },
        ],
      },
      {
        text: 'Run a server',
        items: [
          { text: 'Production setup', link: '/guide/production' },
          { text: 'Your domain and Cloudflare', link: '/guide/domain-setup' },
          { text: 'Hostnames and Caddy', link: '/guide/domains' },
          { text: 'The website (osu-web)', link: '/guide/osu-web' },
          { text: 'Updating', link: '/guide/updating' },
          { text: 'Moving from bancho.py', link: '/guide/migrating' },
        ],
      },
      {
        text: 'Game clients',
        items: [
          { text: 'osu!stable', link: '/clients/stable' },
          { text: 'osu!lazer', link: '/clients/lazer' },
          { text: 'Old clients (2008-2015)', link: '/clients/old-clients' },
        ],
      },
      {
        text: 'Features',
        items: [
          { text: 'Beatmaps and mirrors', link: '/features/beatmaps' },
          { text: 'Custom beatmaps', link: '/features/custom-beatmaps' },
          { text: 'Custom rulesets', link: '/features/custom-rulesets' },
          { text: 'pp and pp reworks', link: '/features/pp-reworks' },
          { text: 'Multiplayer and tournaments', link: '/features/tournaments' },
          { text: 'Spectating', link: '/features/spectating' },
          { text: 'Chat, IRC and commands', link: '/features/irc' },
          { text: 'Bot accounts', link: '/features/bots' },
          { text: 'Medals', link: '/features/achievements' },
          { text: 'Custom medals', link: '/features/custom-medals' },
          { text: 'Loved', link: '/features/loved' },
          { text: 'Nominators (BNs)', link: '/features/bn' },
          { text: 'Support tickets', link: '/features/tickets' },
          { text: 'Store and payments', link: '/features/payments' },
        ],
      },
      {
        text: 'Day to day',
        items: [
          { text: 'Backups', link: '/operations/backups' },
          { text: 'Monitoring and alerts', link: '/operations/monitoring' },
          { text: 'Installing plugins', link: '/operations/plugins' },
          { text: 'Object storage', link: '/operations/object-storage' },
          { text: 'Growing your server', link: '/operations/scaling' },
          { text: 'Kubernetes and k3s', link: '/operations/kubernetes' },
          { text: 'Gateway (raw TCP)', link: '/operations/gateway' },
          { text: 'Troubleshooting', link: '/operations/troubleshooting' },
        ],
      },
      {
        text: 'Developers',
        items: [
          { text: 'Building and testing', link: '/develop/project-structure' },
          { text: 'Writing a plugin', link: '/develop/plugins' },
          { text: 'Plugin reference', link: '/develop/plugin-reference' },
          { text: 'Contributing', link: '/develop/contributing' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'Configuration', link: '/reference/configuration' },
          { text: 'Score ids', link: '/reference/score-ids' },
          { text: 'bancho.py API (v1 & v2)', link: '/reference/bpy-api' },
          { text: 'Roadmap', link: '/reference/roadmap' },
          { text: 'Licences and credits', link: '/reference/licences' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/somtum-fun/TomYum-OSS' },
      { icon: 'discord', link: 'https://discord.gg/U6Ztb3mRyz' },
    ],
    editLink: {
      pattern: 'https://github.com/somtum-fun/tomyum-docs/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
    search: { provider: 'local' },
    footer: {
      message: 'TomYum is MIT licensed. Not affiliated with ppy Pty Ltd; osu! is a trademark of ppy Pty Ltd.',
      copyright: 'Copyright © 2026 blueskychan-dev, somtum.fun & sundeiii',
    },
  },
})

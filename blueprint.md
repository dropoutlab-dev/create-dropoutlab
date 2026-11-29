create-dropoutlab

«Build the foundation once. Configure every project.»

A configuration-driven project scaffolding CLI for creating unified, production-ready DropOutLab open-source project sites from reusable templates.

Instead of rebuilding the same layout, typography, colors, navigation, documentation sections, SEO, theme system, and responsive behavior for every new project, "create-dropoutlab" provides the foundation once — then lets each project define only what makes it different.

✨ What is create-dropoutlab?

"create-dropoutlab" is a project factory for DropOutLab.

It combines:

- Reusable project templates
- Configuration-driven customization
- Shared design system
- Visual configuration dashboard
- Live preview
- Responsive device previews
- Light/dark theme support
- SEO and Open Graph metadata
- AI-agent friendly project information
- Build-ready project output

The template owns HOW. "config.js" owns WHAT.

Create the foundation once. Reuse it across projects.

🚀 Quick Start

npm create dropoutlab@latest my-project

Other package managers:

pnpm create dropoutlab my-project
yarn create dropoutlab my-project
bun create dropoutlab my-project

Navigate into your project:

cd my-project

Start the development environment:

npm run dev

Open the visual dashboard:

/dashboard.html

Configure your project, preview the changes, and save.

Build:

npm run build

🧠 The Philosophy

Most open-source projects repeatedly solve the same frontend problems:

Project A → Layout → Colors → Typography → Navigation → SEO → Theme
Project B → Layout → Colors → Typography → Navigation → SEO → Theme
Project C → Layout → Colors → Typography → Navigation → SEO → Theme

"create-dropoutlab" changes that model:

                 ┌─────────────────────┐
                 │  Reusable Template  │
                 └──────────┬──────────┘
                            │
                            ▼
                      ┌───────────┐
                      │ config.js │
                      └─────┬─────┘
                            │
                            ▼
                   ┌──────────────────┐
                   │ Project Website  │
                   └──────────────────┘

The foundation is shared. The project-specific information is configurable.

One foundation. Many projects.

🏗️ Architecture

create-dropoutlab
│
├── CLI
│   └── Creates a new project
│
├── Templates
│   └── Reusable project foundations
│
├── config.js
│   └── Single source of project customization
│
├── dashboard.html
│   └── Visual configuration environment
│
├── index.html
│   └── Generated project website
│
└── Build
    └── Production output

Workflow

CREATE → CONFIGURE → PREVIEW → SAVE → BUILD → SHIP

📦 Templates

Currently Available

Template| Status| Description
"spa-html"| Available| Framework-free HTML, CSS and JavaScript project foundation
"react-next"| Coming soon| Planned React / Next.js foundation

The architecture allows additional templates to be introduced without changing the CLI identity.

Potential future templates:

- Static documentation
- CLI projects
- JavaScript libraries
- Other reusable project foundations

🛠️ CLI

Create a project

npm create dropoutlab@latest

Specify a project directory:

npm create dropoutlab@latest my-project

Select a template:

npm create dropoutlab@latest my-project -- --template spa-html

Non-interactive mode

Use "--yes" to skip interactive prompts.

npm create dropoutlab@latest my-project -- \
  --yes \
  --tagline "A better way to build things" \
  --description "Project description" \
  --github "https://github.com/example/project" \
  --author "Your Name" \
  --accent "#7C3AED"

CLI Options

Option| Description
"-t, --template <id>"| Select a project template
"-y, --yes"| Skip interactive prompts
"--tagline <text>"| Project tagline
"--description <text>"| Project description
"--github <url>"| GitHub repository URL
"--author <name>"| Project author
"--accent <hex>"| Project accent color
"--no-git"| Skip Git initialization
"-h, --help"| Display help
"-v, --version"| Display version

⚙️ Configuration

Every generated project has a central configuration file:

config.js

This is the single source of project-specific customization.

You can edit it manually or use the visual dashboard.

The separation is intentional:

- Template defines the implementation.
- Configuration defines the project.

Project Identity

The "project" object contains project-specific information:

project: {
  name: "My Project",
  tagline: "A better way to build things",
  description: "A concise project description.",
  pkg: "my-project",
  github: "https://github.com/example/my-project",
  npm: "https://www.npmjs.com/package/my-project",
  author: "Your Name",
  authorUrl: "https://example.com",
  url: "https://example.com",
  version: "1.0.0",
  accent: "#7C3AED",
  year: 2026
}

Site & SEO

The "site" object controls website metadata:

site: {
  name: "My Project",
  title: "My Project — Build Better",
  description: "...",
  ogDescription: "...",
  url: "https://example.com",
  locale: "en_US",
  version: "1.0.0",
  licenseUrl: "...",
  robots: "index,follow",
  ogImage: "...",
  jsonLd: {},
  themeColor: {
    light: "...",
    dark: "..."
  },
  favicon: "..."
}

Supported metadata includes:

- Page title
- Meta description
- Open Graph metadata
- Robots configuration
- Favicon
- Theme colors
- JSON-LD structured data
- Project URLs

Head metadata is synchronized into the generated HTML through the project's sync process.

Branding & Navigation

Project branding and navigation are configurable through:

brand: {}
links: {}
nav: []

Hero Section

The hero configuration controls the primary project introduction:

hero: {
  eyebrow: "...",
  title: "...",
  lede: "...",
  rail: "...",
  install: {},
  actions: [],
  agent: {}
}

The installation configuration supports npm, pnpm, yarn, and bun.

The hero can also expose project-specific information intended for AI agents.

🧩 Configurable Sections

The website is composed of configurable sections.

Supported section types:

features
accordion
table
prose
links
cards
newsletter

Example:

sections: [
  {
    id: "features",
    type: "features",
    title: "Why this project?",
    lead: "A concise explanation.",
    enabled: true
  }
]

Sections can be:

- Enabled or disabled
- Reordered
- Duplicated
- Deleted
- Created from predefined presets

Different projects can use the same foundation without requiring identical content.

🎨 Theme System

The theme system uses shared design tokens.

It controls:

- Typography
- Monospace fonts
- Spacing
- Container widths
- Header dimensions
- Navigation rails
- Borders
- Border radii
- Light theme
- Dark theme
- Accent colors

Supported default modes:

system
light
dark

One Accent Color

Define the project's primary accent:

project: {
  accent: "#7C3AED"
}

The theme system derives related accent values from this source.

One accent. One visual identity.

🚦 Feature Flags

Individual projects can enable or disable shared features.

Example:

features: {
  themeToggle: true,
  commandPalette: true,
  scrollCta: true,
  typing: true,
  terminal: true,
  agentCopy: true,
  starBadge: true,
  npmLink: true,
  footerStatus: true
}

This keeps the foundation reusable while allowing project-specific feature selection.

🖥️ Visual Dashboard

Every generated project includes:

/dashboard.html

The dashboard is a visual configuration environment, not merely a form editor.

Available Capabilities

- Site & SEO configuration
- Brand & navigation editing
- Hero editing
- Section management
- Footer configuration
- Feature configuration
- Theme configuration
- Custom CSS and JavaScript
- Raw "config.js" editor
- Live preview
- Responsive device preview
- Theme preview
- Undo and redo
- Draft recovery
- Save and download

Live Preview

The dashboard renders the project inside an iframe and sends the current configuration to the preview.

Dashboard
    │
    │ Configuration
    ▼
Live Preview

Changes can be inspected without manually rebuilding the project after every edit.

Responsive Preview

Preview the project at different viewport sizes:

- Desktop
- Tablet
- Mobile

Theme Preview

Switch the preview between supported light and dark appearances.

Undo & Redo

The dashboard maintains bounded editing history.

Draft Recovery

The dashboard stores an editable draft locally.

If the page is closed with unsaved changes, it can offer the option to restore or discard the draft.

Save Behavior

When connected to the development server, the dashboard can save configuration directly to:

config.js

When operating offline, it can download the configuration file instead.

The development server also synchronizes generated head metadata and related project files.

🎨 Shared Design System

The dashboard and generated website use the same design-token system.

              Shared Design Tokens
                       │
             ┌─────────┴─────────┐
             ▼                   ▼
         Dashboard           Project Site

This keeps the configuration environment visually consistent with the generated project.

🤖 AI-Agent Friendly

Generated projects can expose structured project information intended for AI-assisted workflows.

The hero configuration supports an agent-oriented prompt/copy section.

This can help AI coding agents and repository assistants understand project-specific information.

The goal is not to make every project AI-powered.

The goal is to make projects AI-readable and AI-friendly.

🧱 Customization

The configuration system provides custom CSS and JavaScript escape hatches:

custom: {
  css: "...",
  js: "..."
}

Use configuration first.

Use custom CSS or JavaScript when project-specific behavior requires it.

📁 Project Structure

A generated project follows the selected template's structure.

Conceptually:

my-project/
│
├── config.js
├── dashboard.html
├── index.html
│
├── css/
│   ├── tokens.css
│   └── base.css
│
├── js/
│   └── ...
│
├── assets/
│   └── ...
│
├── package.json
│
└── dist/
    └── Production output

The exact structure is determined by the selected template.

🔐 Trusted HTML

Some configuration fields intentionally support trusted HTML.

For example:

title: "Install with <code>npm</code>"

Or:

description: 'Built by <strong>DropOutLab</strong>.'

Only use trusted content in these fields.

🧪 Development

Clone the repository:

git clone <repository-url>
cd create-dropoutlab

Install dependencies:

npm install

Start the development environment:

npm run dev

Build:

npm run build

The exact available scripts depend on the current package implementation.

🛣️ Roadmap

Potential future development:

- [ ] React / Next.js template
- [ ] Static documentation template
- [ ] CLI project template
- [ ] Library project template
- [ ] Additional reusable project foundations

The objective is not to make the CLI larger for its own sake.

The objective is to make the foundation more reusable.

🎯 When Should You Use create-dropoutlab?

Use "create-dropoutlab" when starting a new DropOutLab open-source project and you want:

- Consistent project identity
- A reusable visual system
- Configurable documentation sections
- Built-in SEO foundations
- Responsive behavior
- Theme support
- Installation instructions
- Project metadata
- A visual configuration workflow
- Less repetitive frontend development

🚫 What create-dropoutlab Is Not

"create-dropoutlab" is not intended to be:

- A generic website builder
- A CMS
- A full static-site generator
- A replacement for Next.js
- A replacement for React
- A generic drag-and-drop page builder

It is a reusable project foundation and scaffolding system.

📜 License

See the repository's "LICENSE" file for the applicable license.

☠️ Philosophy

«Build the foundation once. Configure every project.»

"create-dropoutlab" exists to eliminate unnecessary repetition between open-source projects.

Don't rebuild the same layout, theme, navigation, SEO, responsive behavior, documentation structure, and project metadata for every project.

Build the foundation once.

Then configure what actually changes.

---

DropOutLab

One foundation. Many projects. Zero unnecessary repetition.
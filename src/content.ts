export const hero = {
  greeting: "Hi, I'm",
  name: 'Jaime García-Page',
  role: 'Full stack developer',
}

export const portfolio = {
  title: 'My portfolio',
  address: 'jaimegpm.github.io/Portfolio',
  href: 'https://jaimegpm.github.io/Portfolio/',
}

export const technologies = {
  title: 'Technologies',
  groups: [
    { label: ['Languages'], names: ['Rust', 'TypeScript', 'Java', 'C#', 'C++', 'JavaScript', 'SQL'] },
    { label: ['Frontend'], names: ['React', 'Next.js', 'Tailwind', 'HTML', 'CSS'] },
    { label: ['Backend'], names: ['Spring', '.NET', 'REST APIs', 'Swagger', 'Postman'] },
    { label: ['Data and', 'tools'], names: ['PostgreSQL', 'Oracle', 'Supabase', 'Docker', 'Git'] },
    { label: ['Desktop'], names: ['Tauri', 'WPF', 'Qt Quick', 'Direct3D'] },
    { label: ['Low level'], names: ['FPGA', 'Verilog', 'Assembly', 'ESP32', 'Firmware'] },
  ],
  agentic: { label: ['Agentic', 'development'], since: 'Since 2023' },
} as const

export type Technology = (typeof technologies.groups)[number]['names'][number]

export const eclipseCode = {
  title: 'EclipseCode',
  subtitle: 'Agentic Development Environment',
  stack: 'Rust, React, Tauri',
  text: 'My own orchestrator for AI agents, all in one app.',
  features: [
    'Switch between providers',
    'One agent can lead the others',
    'Groups of bots that work together',
    'Git built in',
  ],
}

export interface Project {
  name: string
  stack: string
}

export const projects = {
  title: 'Projects',
  reshadeDBD: { name: 'ReshadeDBD', stack: 'C#, .NET, Direct3D', href: 'https://github.com/jaimegpm/ReshadeDBD' },
  busTool: { name: 'bus-tool', stack: 'React', href: 'https://jaimegpm.github.io/bus-tool/' },
  barber: { name: 'THELABARBER', stack: 'Next.js, Supabase' },
  optimizer: { name: 'EclipseOptimizer', stack: 'C++' },
  backup: { name: 'EclipseBackup', stack: 'C#, .NET' },
  cord: { name: 'EclipseCord', stack: 'C++, Qt Quick' },
}

export const privateProjects = {
  title: 'Private',
  list: [
    { name: 'EclipseDMA', stack: 'FPGA, Verilog' },
    { name: 'Eclipse Makcu AI', stack: 'ESP32' },
    { name: 'EclipseScripts', stack: '' },
  ],
}

export const repositories = {
  title: 'All my repositories',
  href: 'https://github.com/jaimegpm?tab=repositories',
}

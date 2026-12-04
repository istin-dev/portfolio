export const profile = {
  name: 'Istin B',
  first: 'ISTIN',
  last: 'B',
  roles: ['Software Developer', 'AI / ML Engineer', 'Spring Boot Developer', 'Full-Stack Builder'],
  tagline: 'I build fast, reliable full-stack products and teach machines to see.',
  bio: [
    "I'm a final-year Computer Science student at Saveetha Engineering College who loves building products end to end: clean REST APIs in Spring Boot and Hono, sharp React interfaces, and the data layer underneath.",
    'On the AI/ML side I work with scikit-learn, OpenCV and YOLO, from classical models on medical X-rays to real-time computer vision.',
  ],
  education: {
    degree: 'B.E. Computer Science & Engineering',
    school: 'Saveetha Engineering College',
    year: '2027',
  },
  github: 'https://github.com/istin-dev',
  linkedin: 'https://www.linkedin.com/in/istinb/',
}

export const experience = [
  {
    role: 'Graduate Intern',
    org: 'Rocket India',
    period: 'Aug – Sep 2026',
    points: [
      'Built and integrated features across a Java + Spring Boot backend and React frontend.',
      'Designed REST APIs and SQL schemas; applied DSA fundamentals to keep endpoints efficient.',
    ],
    tags: ['Java', 'React', 'Spring Boot', 'SQL', 'REST APIs', 'DSA'],
  },
  {
    role: 'B.E. Computer Science & Engineering',
    org: 'Saveetha Engineering College',
    period: '2023 – 2027',
    points: ['Core focus: OOP, data structures & algorithms, databases, machine learning.'],
    tags: ['OOP', 'DSA', 'Collections', 'ML'],
  },
]

export type SkillGroup = { title: string; color: string; items: string[] }

export const skillGroups: SkillGroup[] = [
  { title: 'Languages', color: '#5ce1ff', items: ['Java', 'Python', 'TypeScript'] },
  { title: 'Frontend', color: '#a78bfa', items: ['React', 'TypeScript', 'HTML', 'CSS'] },
  { title: 'Backend', color: '#ff6bd6', items: ['Spring Boot', 'Hono', 'REST APIs'] },
  { title: 'Databases', color: '#4ade80', items: ['MySQL', 'PostgreSQL', 'Firebase'] },
  {
    title: 'AI / ML',
    color: '#fbbf24',
    items: ['Scikit-learn', 'NumPy', 'PCA', 'Logistic Regression', 'OpenCV', 'YOLO'],
  },
  { title: 'Core', color: '#f87171', items: ['OOP', 'DSA', 'Collections'] },
]

/** Unique skills for the 3D sphere, coloured by their first group. */
export const sphereSkills = (() => {
  const seen = new Set<string>()
  const out: { label: string; color: string }[] = []
  for (const g of skillGroups)
    for (const s of g.items)
      if (!seen.has(s)) {
        seen.add(s)
        out.push({ label: s, color: g.color })
      }
  return out
})()

export const projects = [
  {
    title: 'Vilha',
    subtitle: 'Property Marketplace',
    description:
      'A live real-estate marketplace for listing and discovering properties, with fast media delivery from Cloudflare R2 and a lightweight Hono API.',
    stack: ['React', 'TypeScript', 'Hono', 'Firebase', 'Cloudflare R2'],
    link: 'https://vilha.in',
    linkLabel: 'Visit live site',
    accent: '#5ce1ff',
    glyph: '⌂',
  },
  {
    title: 'Pneumonia Classifier',
    subtitle: 'Chest X-ray · ML',
    description:
      'Classifies chest X-rays as normal or pneumonia: images are flattened, compressed with PCA and fed to a tuned logistic-regression model.',
    stack: ['Python', 'Scikit-learn', 'PCA', 'Logistic Regression'],
    link: 'https://github.com/istin-dev/Chest-Xray-Pneumonia-Logistic-regression',
    linkLabel: 'View code',
    accent: '#fbbf24',
    glyph: '✚',
  },
  {
    title: 'FoodHub',
    subtitle: 'Food Ordering App',
    description:
      'Full-stack ordering platform with menus, carts and orders, powered by a Java 21 Spring Boot REST backend on PostgreSQL and a React frontend.',
    stack: ['React', 'Java 21', 'Spring Boot', 'PostgreSQL'],
    link: 'https://github.com/Athiganesh-2006/FOODHUB-BACKEND',
    linkLabel: 'View code',
    accent: '#ff6bd6',
    glyph: '◎',
  },
]

import { resolveLanguage } from './i18n'

// Conjuntos iniciais de sites por perfil no Onboarding.
export function getOnboardingProfile(profileId, language = 'auto') {
  const isEn = resolveLanguage(language) === 'en'

  const catDev = isEn ? 'dev' : 'dev'
  const catWork = isEn ? 'work' : 'trabalho'
  const catStudy = isEn ? 'study' : 'estudos'
  const catDesign = isEn ? 'design' : 'design'
  const catTools = isEn ? 'tools' : 'ferramentas'
  const catMedia = isEn ? 'media' : 'mídia'
  const catDaily = isEn ? 'daily' : 'dia a dia'

  const profiles = {
    dev: {
      categories: [catDev, catTools, catWork, catMedia],
      sites: [
        { name: 'GitHub', url: 'https://github.com', category: catDev },
        { name: 'MDN Docs', url: 'https://developer.mozilla.org', category: catDev },
        { name: isEn ? 'Hacker News' : 'TabNews', url: isEn ? 'https://news.ycombinator.com' : 'https://www.tabnews.com.br', category: catDev },
        { name: 'Vercel', url: 'https://vercel.com', category: catDev },
        { name: 'ChatGPT', url: 'https://chatgpt.com', category: catTools },
        { name: 'Perplexity', url: 'https://www.perplexity.ai', category: catTools },
        { name: 'Gmail', url: 'https://mail.google.com', category: catWork },
        { name: 'YouTube', url: 'https://www.youtube.com', category: catMedia },
      ],
      newsProvider: isEn ? 'hackernews' : 'tabnews',
    },
    student: {
      categories: [catStudy, catTools, catMedia],
      sites: [
        { name: 'Notion', url: 'https://www.notion.so', category: catStudy },
        { name: 'Wikipedia', url: isEn ? 'https://en.wikipedia.org' : 'https://pt.wikipedia.org', category: catStudy },
        { name: 'Google Drive', url: 'https://drive.google.com', category: catStudy },
        { name: 'Google Scholar', url: 'https://scholar.google.com', category: catStudy },
        { name: 'ChatGPT', url: 'https://chatgpt.com', category: catTools },
        { name: 'Calendar', url: 'https://calendar.google.com', category: catTools },
        { name: 'YouTube', url: 'https://www.youtube.com', category: catMedia },
        { name: 'Spotify', url: 'https://open.spotify.com', category: catMedia },
      ],
      newsProvider: isEn ? 'hackernews' : 'tabnews',
    },
    creative: {
      categories: [catDesign, catTools, catMedia],
      sites: [
        { name: 'Figma', url: 'https://www.figma.com', category: catDesign },
        { name: 'Dribbble', url: 'https://dribbble.com', category: catDesign },
        { name: 'Behance', url: 'https://www.behance.net', category: catDesign },
        { name: 'Unsplash', url: 'https://unsplash.com', category: catDesign },
        { name: 'Pinterest', url: 'https://www.pinterest.com', category: catDesign },
        { name: 'Coolors', url: 'https://coolors.co', category: catTools },
        { name: 'YouTube', url: 'https://www.youtube.com', category: catMedia },
        { name: 'Spotify', url: 'https://open.spotify.com', category: catMedia },
      ],
      newsProvider: 'reddit',
      redditSubreddit: 'design',
    },
    general: {
      categories: [catDaily, catWork, catMedia],
      sites: [
        { name: 'Gmail', url: 'https://mail.google.com', category: catDaily },
        { name: 'Google Maps', url: 'https://maps.google.com', category: catDaily },
        { name: 'Calendar', url: 'https://calendar.google.com', category: catWork },
        { name: 'Google Drive', url: 'https://drive.google.com', category: catWork },
        { name: 'ChatGPT', url: 'https://chatgpt.com', category: catDaily },
        { name: 'YouTube', url: 'https://www.youtube.com', category: catMedia },
        { name: 'Spotify', url: 'https://open.spotify.com', category: catMedia },
        { name: 'Netflix', url: 'https://www.netflix.com', category: catMedia },
      ],
      newsProvider: isEn ? 'hackernews' : 'tabnews',
    },
  }

  return profiles[profileId] || profiles.general
}

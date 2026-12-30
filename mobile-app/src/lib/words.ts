const WORDS: Record<string, string> = { 'profile mode': 'card', 'professional mode': 'card', 'business profile': 'business page', storefront: 'page', template: 'design' }

/** The server says "profile mode", "template" and "storefront", as the website does. In the app they are cards, designs and pages. */
export const appWords = (text: string) =>
  text.replace(/\b(profile mode|professional mode|business profile|storefront|template)(s?)\b/gi, (match, word: string, many: string) => {
    const own = WORDS[word.toLowerCase()]! + many
    return /^[A-Z]/.test(match) ? own[0]!.toUpperCase() + own.slice(1) : own
  })

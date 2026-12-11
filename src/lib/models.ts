import availableModels from 'virtual:models'

/** true only when a real model of this exact bottle sits in public/models; otherwise the page stays 2D */
export const hasModel = (slug: string) => availableModels.includes(slug)

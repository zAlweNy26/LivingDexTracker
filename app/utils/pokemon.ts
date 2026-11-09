export const homeGameLabels: Record<string, string> = {
  'brilliant-diamond-shining-pearl': 'Brilliant Diamond / Shining Pearl',
  'legends-arceus': 'Legends: Arceus',
  'legends-za': 'Legends: Z-A',
  'lets-go-pikachu-lets-go-eevee': 'Let\'s Go Pikachu / Let\'s Go Eevee',
  'scarlet-violet': 'Scarlet / Violet',
  'sword-shield': 'Sword / Shield',
}

export function homeGameLabel(slug: string) {
  return homeGameLabels[slug] ?? slug.replaceAll('-', ' ')
}

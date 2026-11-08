export const generationRegions: Record<number, string> = {
  1: 'Kanto',
  2: 'Johto',
  3: 'Hoenn',
  4: 'Sinnoh',
  5: 'Unova',
  6: 'Kalos',
  7: 'Alola',
  8: 'Galar',
  9: 'Paldea',
}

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

export const GenTitles = [
  '<span style=\'color:#FF1111;\'>{0}</span> - <span style=\'color:#11BB11;\'>{1}</span> - <span style=\'color:#1111FF;\'>{2}</span> - <span style=\'color:#FFD733;\'>{3}</span>',
  '<span style=\'color:#DAA520;\'>{0}</span> - <span style=\'color:#C0C0C0;\'>{1}</span> - <span style=\'color:#4FD9FF;\'>{2}</span>',
  '<span style=\'color:#A00000;\'>{0}</span> - <span style=\'color:#0000A0;\'>{1}</span> - <span style=\'color:#FF7327;\'>{2}</span> - <span style=\'color:#00DD00;\'>{3}</span> - <span style=\'color:#00A000;\'>{4}</span>',
  '<span style=\'color:#AAAAFF;\'>{0}</span> - <span style=\'color:#FFAAAA;\'>{1}</span> - <span style=\'color:#999999;\'>{2}</span> - <span style=\'color:#B69E00;\'>{3}</span> - <span style=\'color:#C0C0E1;\'>{4}</span>',
  '<span style=\'color:#444444;\'>{0}</span> - <span style=\'color:#C3C3C3;\'>{1}</span> - <span style=\'color:#424B50;\'>{2}</span> - <span style=\'color:#E3CED0;\'>{3}</span>',
  '<span style=\'color:#025DA6;\'>{0}</span> - <span style=\'color:#EA1A3E;\'>{1}</span> - <span style=\'color:#AB2813;\'>{2}</span> - <span style=\'color:#26649C;\'>{3}</span>',
  '<span style=\'color:#F2952D;\'>{0}</span> - <span style=\'color:#5599C8;\'>{1}</span> - <span style=\'color:#EE7936;\'>{2}</span> - <span style=\'color:#884799;\'>{3}</span> - <span style=\'color:#ffcf11;\'>{4}</span> - <span style=\'color:#c47e39;\'>{5}</span>',
  '<span style=\'color:#00AEEF;\'>{0}</span> - <span style=\'color:#ED1165;\'>{1}</span> - <span style=\'color:#01A4E7;\'>{2}</span> - <span style=\'color:#C584DD;\'>{3}</span> - <span style=\'color:#CECDBE;\'>{4}</span>',
  '<span style=\'color:#D90D19;\'>{0}</span> - <span style=\'color:#842F8C;\'>{1}</span> - <span style=\'color:#1FE0B4;\'>{2}</span>',
] as const

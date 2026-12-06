/**
 * The final alliances of the AUCMP event, copied from the alliance selection table Asaph shared on
 * 6 Dec 2026 (Captain and Round 1 pick). Seeds 1 to 8. The names are the ones on that table.
 */
export interface Alliance {
  seed: number;
  teams: [{ number: number; name: string }, { number: number; name: string }];
}

export const ALLIANCES: Alliance[] = [
  { seed: 1, teams: [{ number: 26000, name: 'Theseus' }, { number: 11146, name: 'Barker Redbacks' }] },
  { seed: 2, teams: [{ number: 23636, name: 'Pymble Bees' }, { number: 14380, name: 'Blue BotBuilders' }] },
  { seed: 3, teams: [{ number: 18359, name: 'Pymble Kids' }, { number: 11143, name: 'Barker Yellowbacks' }] },
  { seed: 4, teams: [{ number: 37615, name: 'Hive Tide' }, { number: 19450, name: 'Splitbot' }] },
  { seed: 5, teams: [{ number: 29550, name: 'Lebob' }, { number: 30070, name: 'Iron Cubs' }] },
  { seed: 6, teams: [{ number: 18228, name: 'Red BotBuilders' }, { number: 18360, name: 'Pymble Pride' }] },
  { seed: 7, teams: [{ number: 30781, name: 'Helix Black' }, { number: 18363, name: 'Rice' }] },
  { seed: 8, teams: [{ number: 11148, name: 'Barker Greybacks' }, { number: 37063, name: 'The Joebytes' }] },
];

/** For the list, for example "Alliance 2: 23636 - Pymble Bees, 14380 - Blue BotBuilders". */
export function allianceLabel(a: Alliance): string {
  return `Alliance ${a.seed}: ${a.teams.map(t => `${t.number} - ${t.name}`).join(', ')}`;
}

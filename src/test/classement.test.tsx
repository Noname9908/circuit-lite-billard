import { describe, expect, it } from 'vitest';
import { countForFilter, isPlacement, playersForFilter, type Player } from '@/data/players';
const player: Player = { id:'fixture',rank:1,number:1001,name:'Joueur de test',city:'Sherbrooke',grade:'S',mmr:1225,gamesPlayed:299 };
describe('Classement officiel',()=>{
  it('reste en placement sous 300 parties, jamais à 300',()=>{expect(isPlacement(player)).toBe(true);expect(isPlacement({...player,gamesPlayed:300})).toBe(false);});
  it('filtre les données fournies par grade',()=>{const players=[player,{...player,id:'pro',grade:'Pro' as const}];expect(playersForFilter(players,'S')).toEqual([player]);expect(countForFilter(players,'Pro')).toBe(1);expect(countForFilter(players,'Tous')).toBe(2);});
});
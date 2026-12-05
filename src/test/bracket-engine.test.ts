import { describe, expect, it } from 'vitest';
import { advanceBracket, generateBracket, readyMatches } from '@/lib/bracket-engine';
describe('Double élimination',()=>{
  it('permet une seconde chance et joue la finale avec reset si nécessaire',async()=>{
    const ids=['a','b','c','d'];const players=ids.map(id=>({id,rating:1000}));let state=await generateBracket(ids);
    expect(readyMatches(state,players,'Open Sans Handicap',5)).toHaveLength(2);
    const losses=new Map<string,number>();let champion:string|undefined;let matches=0;
    while(matches<15){const next=readyMatches(state,players,'Open Sans Handicap',5)[0];if(!next)break;losses.set(next.player2_id,(losses.get(next.player2_id)??0)+1);const result=await advanceBracket(state,next.bracket_match_id,5,2,1);state=result.state;matches++;if(result.standings.length){champion=result.standings.find(s=>s.rank===1)?.id;break;}}
    expect(champion).toBeDefined();expect(matches).toBeGreaterThanOrEqual(6);expect(ids.filter(id=>id!==champion).every(id=>losses.get(id)===2)).toBe(true);
  });
  it('gère les exemptions quand le nombre de joueurs n’est pas une puissance de 2',async()=>{const state=await generateBracket(['a','b','c']);expect(state.participant).toHaveLength(3);expect(readyMatches(state,['a','b','c'].map(id=>({id,rating:900})),'Open Sans Handicap',5).length).toBeGreaterThan(0);});
});
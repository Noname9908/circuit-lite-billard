import { describe, expect, it } from 'vitest';
import { handicapTargets, mmrChanges, mmrK, payoutAmounts, placementMultiplier, promotedGrade, roundMmr } from '@/lib/circuit-rules';
import { INITIAL_CALIBRATIONS } from '@/data/calibration';
import { GRADE_SCALE, maxGrade } from '@/data/players';
describe('MMR officiel',()=>{
  it.each([[949,10],[950,8],[1349,8],[1350,6]])('K à %i MMR = %i',(rating,k)=>expect(mmrK(rating)).toBe(k));
  it.each([[0,4],[50,4],[51,3],[100,3],[101,2],[150,2],[151,1.5],[299,1.5],[300,1]])('placement à %i parties = %f',(games,m)=>expect(placementMultiplier(games)).toBe(m));
  it('calcule deux variations indépendantes avec pénalité de 1 au perdant',()=>{expect(mmrChanges(600,600,0,0,5,4,1)).toEqual([20,-21]);expect(mmrChanges(1200,1200,300,300,5,0,1)).toEqual([20,-21]);expect(mmrChanges(1400,1400,300,300,4,5,2)).toEqual([-4,3]);expect(mmrChanges(600,1000,50,101,5,3,1)).toEqual([186,-75]);});
  it('arrondit les demi-points comme PostgreSQL',()=>{expect(roundMmr(-4.5)).toBe(-5);expect(roundMmr(4.5)).toBe(5);});
  it.each([[799,0,'C'],[800,0,'B'],[949,0,'B'],[950,0,'A'],[1150,99,'A'],[1150,100,'S'],[1350,99,'A'],[1350,100,'SS'],[1600,199,'SS'],[1600,200,'Semi-Pro'],[1900,199,'SS'],[1900,200,'Pro']])('promotion à %i MMR / %i parties = %s',(rating,games,grade)=>expect(promotedGrade(Number(rating),Number(games))).toBe(grade));
  it('conserve le grade le plus élevé à vie',()=>expect(maxGrade('Pro','C')).toBe('Pro'));
});
describe('Handicap',()=>{
  it.each([[0,[5,5]],[74,[5,5]],[75,[5,4]],[174,[5,4]],[175,[5,3]],[299,[5,3]],[300,[6,3]]])('écart %i',(diff,targets)=>{expect(handicapTargets(1000+Number(diff),1000)).toEqual(targets);});
  it('donne la petite cible au moins coté',()=>expect(handicapTargets(600,950)).toEqual([3,6]));
});
describe('Calibrage et bourses',()=>{
  it.each([['C',600,0,false],['B',850,100,true],['A',1025,150,true],['S',1225,200,true],['SS',1450,250,true],['Semi-Pro',1700,300,true],['Pro',1950,300,true]])('barème %s',(grade,rating,games,manual)=>expect(INITIAL_CALIBRATIONS.find(p=>p.grade===grade)).toMatchObject({rating,gamesPlayed:games,isManualCalibrated:manual}));
  it('redistribue 100 % de la cagnotte',()=>{const result=payoutAmounts(16,20,{'1':50,'2':30,'3':20});expect(result.total).toBe(320);expect(result.payouts.map(p=>p.amount)).toEqual([160,96,64]);});
  it('ne perd aucun centime à l’arrondi',()=>{const result=payoutAmounts(1,21,{'1':33.33,'2':33.33,'3':33.34});expect(result.payouts.reduce((sum,p)=>sum+Math.round(p.amount*100),0)).toBe(2100);});
  it('contient les 7 grades officiels',()=>expect(GRADE_SCALE).toEqual(['C','B','A','S','SS','Semi-Pro','Pro']));
});
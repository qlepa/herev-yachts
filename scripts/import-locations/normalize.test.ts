import { describe, expect, test } from 'vitest';
import { countryCodes, groupLocations, normUrl, readDealerRows, slug } from './normalize.ts';
import type { Sheet } from './xlsx.ts';

const galeon: Sheet = {
  name: 'GALEON',
  rows: [
    { A: 'KONTYNENT', B: 'KRAJ', C: 'PRODUCENT', D: 'NAZWA DEALERA', E: 'ADRES', F: 'LINK - NA STRONIE PRODEUCENTA', G: 'LINK DO DEALERA' },
    { A: 'ASIA', B: 'LEBANON', C: 'GALEON', D: 'Ocean World Group', E: 'HDS business Center, Dubai, UAE', F: 'https://www.galeon.yachts/dealers/owg-lb', G: 'https://oceanworldgroup.com/' },
    { A: 'ASIA', B: 'OMAN', C: 'GALEON', D: 'Ocean World Group', E: 'HDS  business Center, Dubai, UAE', F: 'NA', G: 'https://oceanworldgroup.com/' },
    { A: 'AFRYKA', B: 'EGYPT', C: 'GALEON', D: 'Zenith Marine', E: 'NA', G: 'www.zenithmarine.net' },
    { A: 'EUROPA', B: 'Atlantyda', C: 'GALEON', D: 'Nobody', E: 'Somewhere' },
  ],
};
const saxdor: Sheet = {
  name: 'SAXDOR',
  rows: [
    { A: 'KONTYNENT', B: 'KRAJ', C: 'PRODUCENT', D: 'NAZWA DEALERA', E: 'ADRES', F: 'LINK DO DEALERA' },
    { A: 'AZJA', B: 'ZEA', C: 'Saxdor', D: 'OCEAN WORLD GROUP', E: 'HDS business Center, Dubai, UAE', F: 'https://oceanworldgroup.com/' },
    { A: 'EUROPA', B: 'Austria / Germany', C: 'Saxdor', D: 'Boote Pfister', E: 'Seestrasse 1, Lindau' },
  ],
};

describe('dealer import — normalisation', () => {
  test('country cells in Polish, English, upper case, with typos and several countries', () => {
    expect(countryCodes('Wlk. Brytania')).toEqual(['GB']);
    expect(countryCodes('Łotwa')).toEqual(['LV']);
    expect(countryCodes('MAROCCO')).toEqual(['MA']);
    expect(countryCodes('Korea Płd.')).toEqual(['KR']);
    expect(countryCodes('Bahrajn/ZEA')).toEqual(['BH', 'AE']);
    expect(() => countryCodes('Atlantyda')).toThrow('unknown country "Atlantyda"');
  });

  test('links: "NA" dropped, bare domains get https, non-http rejected', () => {
    expect(normUrl('NA')).toBeUndefined();
    expect(normUrl('www.zenithmarine.net')).toBe('https://www.zenithmarine.net/');
    expect(normUrl('javascript:alert(1)')).toBeUndefined();
  });

  test('rows are read by header name; bad rows become problems, not silent drops', () => {
    const { rows, problems } = readDealerRows([galeon, saxdor]);
    expect(rows).toHaveLength(5);
    expect(rows[0]).toMatchObject({ brand: 'galeon', countries: ['LB'], manufacturerUrl: 'https://www.galeon.yachts/dealers/owg-lb', website: 'https://oceanworldgroup.com/' });
    expect(rows[2]).toMatchObject({ name: 'Zenith Marine', address: undefined, website: 'https://www.zenithmarine.net/' });
    expect(rows[3]).toMatchObject({ brand: 'saxdor', countries: ['AE'] });
    expect(problems).toEqual([{ sheet: 'GALEON', line: 5, message: 'unknown country "Atlantyda"' }]);
  });

  test('same dealer at the same address merges across sheets and countries; no address → per country', () => {
    const groups = groupLocations(readDealerRows([galeon, saxdor]).rows);
    const owg = groups.find((g) => g.name === 'Ocean World Group')!;
    expect(owg.countries).toEqual(['LB', 'OM', 'AE']);
    expect(owg.brandKeys).toEqual(['galeon', 'saxdor']);
    expect(owg.rows).toHaveLength(3);
    expect(groups.find((g) => g.name === 'Zenith Marine')).toMatchObject({ address: undefined, countries: ['EG'] });
    expect(groups).toHaveLength(3);
  });

  test('slug', () => {
    expect(slug('Deniz Yatcilik ve Turizm Tic. Ve San. Ltd. Şti')).toBe('deniz-yatcilik-ve-turizm-tic-ve-san-ltd-sti');
    expect(slug('M&D Boote')).toBe('m-and-d-boote');
  });
});

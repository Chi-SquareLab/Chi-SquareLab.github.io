export const institutions = {
  PolyU: 'The Hong Kong Polytechnic University',
  LSE: 'London School of Economics and Political Science',
};

interface Contributor {
  surname: string;
  givenName: string;
  affiliation: keyof typeof institutions;
}

const roster: Contributor[] = [
  { surname: 'DONG', givenName: 'Pinjun', affiliation: 'PolyU' },
  { surname: 'HAN', givenName: 'Ruijian', affiliation: 'PolyU' },
  { surname: 'HUANG', givenName: 'Jian', affiliation: 'PolyU' },
  { surname: 'JIANG', givenName: 'Binyan', affiliation: 'PolyU' },
  { surname: 'TANG', givenName: 'Qiuhan', affiliation: 'PolyU' },
  { surname: 'TAO', givenName: 'Jiran', affiliation: 'PolyU' },
  { surname: 'WANG', givenName: 'Chenyang', affiliation: 'PolyU' },
  { surname: 'WU', givenName: 'Yifan', affiliation: 'PolyU' },
  { surname: 'YUAN', givenName: 'Panxu', affiliation: 'PolyU' },
  { surname: 'YAO', givenName: 'Qiwei', affiliation: 'LSE' },
];

export const contributors = roster.sort((a, b) =>
  a.surname.localeCompare(b.surname, 'en') || a.givenName.localeCompare(b.givenName, 'en'),
);

export const institutions = {
  PolyU: 'The Hong Kong Polytechnic University',
  LSE: 'London School of Economics and Political Science',
  SJTU: 'Shanghai Jiao Tong University',
};

interface TeamGroup {
  role: 'Leader' | 'Member' | 'Advisor';
  people: { surname: string; givenName: string; affiliation: keyof typeof institutions }[];
}

const groups: TeamGroup[] = [
  {
    role: 'Leader',
    people: [
      { surname: 'JIANG', givenName: 'Binyan', affiliation: 'PolyU' },
      { surname: 'YAO', givenName: 'Qiwei', affiliation: 'LSE' },
    ],
  },
  {
    role: 'Member',
    people: [
      { surname: 'DONG', givenName: 'Pinjun', affiliation: 'PolyU' },
      { surname: 'HONG', givenName: 'Xinyi', affiliation: 'SJTU' },
      { surname: 'TANG', givenName: 'Qiuhan', affiliation: 'PolyU' },
      { surname: 'TAO', givenName: 'Jiran', affiliation: 'PolyU' },
      { surname: 'WU', givenName: 'Yifan', affiliation: 'PolyU' },
    ],
  },
  {
    role: 'Advisor',
    people: [
      { surname: 'HAN', givenName: 'Ruijian', affiliation: 'PolyU' },
      { surname: 'HUANG', givenName: 'Jian', affiliation: 'PolyU' },
    ],
  },
];

export const team = groups.map(({ role, people }) => ({
  role,
  people: [...people].sort((a, b) =>
    a.surname.localeCompare(b.surname, 'en') || a.givenName.localeCompare(b.givenName, 'en'),
  ),
}));

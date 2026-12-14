const castImages = (name) => ({
  src: `/img/cast/${name}.webp`,
  small: `/img/cast/${name}-s.webp`,
});

export const CAST = [
  {
    id: 'azzouz',
    name: 'الكابتن عزوز',
    role: 'قبطان الطيارة',
    tone: '#e07a1f',
    line: 'بطل المسلسل، وبيقدمه سامح حسين، صاحب الفكرة والإنتاج.',
    ...castImages('azzouz'),
  },
  {
    id: 'nanaa',
    name: 'نعناعة',
    role: 'إيمان السيد',
    tone: '#2f9e8f',
    line: 'من الشخصيات الأساسية في الحلقة الأولى، وبتلعبها إيمان السيد.',
    ...castImages('nanaa'),
  },
  {
    id: 'hesa',
    name: 'هيصة',
    role: 'محمد ثروت',
    tone: '#c2477e',
    line: 'من الأربعة الأساسيين في تتر الحلقة الأولى، بتمثيل محمد ثروت.',
    ...castImages('hesa'),
  },
  {
    id: 'goggles',
    name: 'عم سيد',
    role: 'بيومي فؤاد',
    tone: '#3e6db5',
    line: 'من الأربعة الأساسيين في تتر الحلقة الأولى، وبيقدمه بيومي فؤاد.',
    ...castImages('goggles'),
  },
  {
    id: 'jouda',
    name: 'جودة',
    role: 'سليمان عيد',
    tone: '#4f86b3',
    line: 'من شلة الشمندورة، وبيقدمه سليمان عيد.',
    ...castImages('jouda'),
  },
  {
    id: 'bearded',
    name: 'سلامة',
    role: 'عبدالله مشرف',
    tone: '#7a5a3a',
    line: 'من شلة الشمندورة، وبيقدمه عبدالله مشرف.',
    ...castImages('bearded'),
  },
  {
    id: 'parrot',
    name: 'شمندي',
    role: 'الببغاء',
    tone: '#2b8ab5',
    line: 'الببغاء، واسمه شمندي في وصف حلقات الجزء الثالث.',
    ...castImages('parrot'),
  },
];

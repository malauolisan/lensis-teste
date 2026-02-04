
import { UserRole, User, Question, School, Exam, Class, Descriptor, GradeLevel, Shift } from './types';

export const MOCK_SCHOOLS: School[] = [
  { id: 'school-1', name: 'Colégio Alpha', city: 'São Paulo' },
  { id: 'school-2', name: 'Instituto Beta', city: 'Rio de Janeiro' },
];

export const MOCK_USERS: User[] = [
  // ADMINISTRADORES DA REDE (SYSTEM_DIRECTOR)
  { 
    id: 'user-1', 
    registration: 'ADM-001',
    name: 'Admin Lensis Master', 
    email: 'master@lensis.com', 
    role: UserRole.SYSTEM_DIRECTOR,
    password: '123'
  },
  { 
    id: 'user-8', 
    registration: 'ADM-002',
    name: 'Gestora Ana Clara', 
    email: 'ana.clara@lensis.com', 
    role: UserRole.SYSTEM_DIRECTOR,
    password: '123'
  },
  { 
    id: 'user-9', 
    registration: 'ADM-003',
    name: 'Marcos Andrade', 
    email: 'marcos@lensis.com', 
    role: UserRole.SYSTEM_DIRECTOR,
    password: '123'
  },

  // DIRETORES (DIRECTOR)
  { 
    id: 'user-2', 
    registration: 'DIR-101',
    name: 'Diretor Ricardo Alpha', 
    email: 'diretoria@alpha.com', 
    role: UserRole.DIRECTOR, 
    schoolId: 'school-1',
    password: '123'
  },
  { 
    id: 'user-5', 
    registration: 'DIR-102',
    name: 'Diretora Silvia Beta', 
    email: 'diretoria@beta.com', 
    role: UserRole.DIRECTOR, 
    schoolId: 'school-2',
    password: '123'
  },
  { 
    id: 'user-10', 
    registration: 'DIR-103',
    name: 'Laura Mendes', 
    email: 'laura@alpha.com', 
    role: UserRole.DIRECTOR, 
    schoolId: 'school-1',
    password: '123'
  },

  // PROFESSORES (TEACHER)
  { 
    id: 'user-3', 
    registration: 'PRF-501',
    name: 'Prof. João Silva', 
    email: 'joao@alpha.com', 
    role: UserRole.TEACHER, 
    schoolIds: ['school-1'],
    classIds: ['class-A'],
    disciplines: ['Matemática', 'Física'],
    gradeLevels: ['3ª Série EM'],
    shifts: ['Matutino'],
    password: '123'
  },
  { 
    id: 'user-6', 
    registration: 'PRF-502',
    name: 'Profa. Maria Helena', 
    email: 'maria.helena@beta.com', 
    role: UserRole.TEACHER, 
    schoolIds: ['school-2'],
    classIds: ['class-B'],
    disciplines: ['Ciências', 'Biologia'],
    gradeLevels: ['9º Ano'],
    shifts: ['Vespertino'],
    password: '123'
  },
  { 
    id: 'user-11', 
    registration: 'PRF-503',
    name: 'Prof. André Souza', 
    email: 'andre@beta.com', 
    role: UserRole.TEACHER, 
    schoolIds: ['school-2'],
    classIds: ['class-B'],
    disciplines: ['História'],
    gradeLevels: ['9º Ano'],
    shifts: ['Vespertino'],
    password: '123'
  },

  // ESTUDANTES (STUDENT)
  { 
    id: 'user-4', 
    registration: 'ALU-001',
    name: 'Carlos Oliveira', 
    email: 'carlos@estudante.com', 
    role: UserRole.STUDENT, 
    schoolId: 'school-1', 
    classId: 'class-A',
    gradeLevel: '3ª Série EM',
    shift: 'Matutino',
    password: '123' 
  },
  { 
    id: 'user-7', 
    registration: 'ALU-002',
    name: 'Julia Santos', 
    email: 'julia@estudante.com', 
    role: UserRole.STUDENT, 
    schoolId: 'school-2', 
    classId: 'class-B',
    gradeLevel: '9º Ano',
    shift: 'Vespertino',
    password: '123' 
  },
  { 
    id: 'user-12', 
    registration: 'ALU-003',
    name: 'Roberto Almeida', 
    email: 'roberto@estudante.com', 
    role: UserRole.STUDENT, 
    schoolId: 'school-1', 
    classId: 'class-A',
    gradeLevel: '3ª Série EM',
    shift: 'Matutino',
    password: '123' 
  }
];

export const INITIAL_BNCC_DESCRIPTORS: Record<string, Descriptor[]> = {
  'Matemática': [
    { code: 'EF04MA03', title: 'Problemas com Números Naturais', description: 'Resolver e elaborar problemas com números naturais envolvendo adição e subtração, utilizando estratégias diversas.' },
    { code: 'EF04MA05', title: 'Problemas de Multiplicação e Divisão', description: 'Resolver e elaborar problemas de multiplicação e divisão com números naturais.' },
    { code: 'EF04MA06', title: 'Sistema de Numeração Decimal', description: 'Resolver e elaborar problemas envolvendo diferentes significados da multiplicação e da divisão: adição de parcelas iguais, configuração retangular, repartição equitativa e medida.' },
    { code: 'EF04MA09', title: 'Frações Unitárias', description: 'Reconhecer as frações unitárias mais usuais (1/2, 1/3, 1/4, 1/5, 1/10 e 1/100) como unidades de medida menores do que uma unidade.' },
    { code: 'EF04MA17', title: 'Localização e Movimentação', description: 'Associar prismas e pirâmides a suas planificações e analisar, nomear e comparar seus atributos.' },
    { code: 'EF04MA20', title: 'Medidas de Tempo', description: 'Medir e estimar comprimentos (incluindo perímetros), massas e capacidades, utilizando unidades de medida padronizadas mais usuais.' },
    { code: 'EF04MA22', title: 'Sistema Monetário', description: 'Ler e registrar medidas e intervalos de tempo em horas, minutos e segundos em situações relacionadas ao seu cotidiano.' },
    { code: 'EF04MA27', title: 'Tabelas e Gráficos', description: 'Analisar dados apresentados em tabelas simples ou de dupla entrada e em gráficos de colunas ou pictóricos, com base em informações das diferentes áreas do conhecimento.' }
  ],
  'Física': [
    { code: 'EM13CNT101', title: 'Fenômenos Naturais', description: 'Analisar fenômenos naturais sob a ótica da mecânica.' },
  ]
};

export const MOCK_CLASSES: Class[] = [
  { 
    id: 'class-A', 
    name: '3º Ano Médio - A', 
    schoolId: 'school-1', 
    grade: '3ª Série EM',
    shift: 'Matutino',
    teacherIds: ['user-3'], 
    studentIds: ['user-4', 'user-12'] 
  },
  { 
    id: 'class-B', 
    name: '9º Ano Fundamental - B', 
    schoolId: 'school-2', 
    grade: '9º Ano',
    shift: 'Vespertino',
    teacherIds: ['user-6', 'user-11'], 
    studentIds: ['user-7'] 
  }
];

export const MOCK_QUESTIONS: Question[] = [
  {
    id: 'q-mat4-1',
    code: 'MAT4-EF-001',
    text: 'A biblioteca da escola de Lucas tem 1.350 livros. No mês passado, a escola recebeu uma doação de 485 livros novos. Quantos livros a biblioteca tem agora?',
    options: ['865 livros', '1.735 livros', '1.835 livros', '1.935 livros'],
    correctAnswer: 2,
    parameters: { a: 1.0, b: -1.2, c: 0.25 },
    subject: 'Matemática',
    descriptor: 'EF04MA03',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['adição', 'problema'],
    createdAt: '2024-05-21T10:00:00Z'
  },
  {
    id: 'q-mat4-2',
    code: 'MAT4-EF-002',
    text: 'Um fazendeiro colheu 4 caixas de laranjas. Se cada caixa contém 125 laranjas, quantas laranjas ele colheu no total?',
    options: ['480 laranjas', '500 laranjas', '525 laranjas', '600 laranjas'],
    correctAnswer: 1,
    parameters: { a: 1.2, b: -0.5, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['multiplicação', 'problema'],
    createdAt: '2024-05-21T10:01:00Z'
  },
  {
    id: 'q-mat4-3',
    code: 'MAT4-EF-003',
    text: 'No número 5.842, qual é o valor posicional do algarismo 8?',
    options: ['8', '80', '800', '8000'],
    correctAnswer: 2,
    parameters: { a: 1.5, b: -1.5, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA06',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['sistema decimal', 'valor posicional'],
    createdAt: '2024-05-21T10:02:00Z'
  },
  {
    id: 'q-mat4-4',
    code: 'MAT4-EF-004',
    text: 'Joana dividiu uma pizza em 8 fatias iguais e comeu 3 fatias. Qual fração representa a parte da pizza que Joana comeu?',
    options: ['3/5', '5/8', '8/3', '3/8'],
    correctAnswer: 3,
    parameters: { a: 1.3, b: -0.2, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA09',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['frações', 'leitura'],
    createdAt: '2024-05-21T10:03:00Z'
  },
  {
    id: 'q-mat4-5',
    code: 'MAT4-EF-005',
    text: 'Um filme começou às 14h30 e terminou às 16h15. Qual foi a duração do filme?',
    options: ['1 hora e 15 minutos', '1 hora e 45 minutos', '2 horas e 15 minutos', '2 horas e 45 minutos'],
    correctAnswer: 1,
    parameters: { a: 1.4, b: 0.1, c: 0.18 },
    subject: 'Matemática',
    descriptor: 'EF04MA20',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['medidas', 'tempo'],
    createdAt: '2024-05-21T10:04:00Z'
  },
  {
    id: 'q-mat4-6',
    code: 'MAT4-EF-006',
    text: 'Pedro comprou um lanche de R$ 12,50 e um suco de R$ 5,75. Se ele pagou com uma nota de R$ 20,00, quanto ele recebeu de troco?',
    options: ['R$ 1,75', 'R$ 2,25', 'R$ 7,50', 'R$ 18,25'],
    correctAnswer: 0,
    parameters: { a: 1.6, b: 0.5, c: 0.15 },
    subject: 'Matemática',
    descriptor: 'EF04MA22',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['sistema monetário', 'problema'],
    createdAt: '2024-05-21T10:05:00Z'
  },
  {
    id: 'q-mat4-7',
    code: 'MAT4-EF-007',
    text: 'Um ônibus de excursão tem 45 lugares. Se 3 ônibus iguais a esse forem contratados para uma viagem, quantas pessoas poderão ser transportadas?',
    options: ['125 pessoas', '135 pessoas', '145 pessoas', '155 pessoas'],
    correctAnswer: 1,
    parameters: { a: 1.2, b: -0.6, c: 0.22 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['multiplicação', 'problema'],
    createdAt: '2024-05-21T10:06:00Z'
  },
  {
    id: 'q-mat4-8',
    code: 'MAT4-EF-008',
    text: 'Se uma professora quer distribuir igualmente 96 lápis entre seus 8 alunos, quantos lápis cada aluno receberá?',
    options: ['10 lápis', '11 lápis', '12 lápis', '14 lápis'],
    correctAnswer: 2,
    parameters: { a: 1.3, b: -0.3, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['divisão', 'problema'],
    createdAt: '2024-05-21T10:07:00Z'
  },
  {
    id: 'q-mat4-9',
    code: 'MAT4-EF-009',
    text: 'Qual figura geométrica tem 3 lados e 3 ângulos?',
    options: ['Quadrado', 'Círculo', 'Triângulo', 'Retângulo'],
    correctAnswer: 2,
    parameters: { a: 1.8, b: -2.0, c: 0.25 },
    subject: 'Matemática',
    descriptor: 'EF04MA17',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['geometria', 'formas'],
    createdAt: '2024-05-21T10:08:00Z'
  },
  {
    id: 'q-mat4-10',
    code: 'MAT4-EF-010',
    text: 'O gráfico abaixo mostra a quantidade de frutas vendidas em uma feira. Qual foi a fruta menos vendida?',
    options: ['Maçã (80)', 'Banana (120)', 'Laranja (95)', 'Uva (65)'],
    correctAnswer: 3,
    parameters: { a: 1.1, b: -1.0, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA27',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['gráficos', 'leitura de dados'],
    createdAt: '2024-05-21T10:09:00Z'
  },
  {
    id: 'q-mat4-11',
    code: 'MAT4-EF-011',
    text: 'Em um campeonato de futebol, um time marcou 3 gols na primeira partida, 2 na segunda e 4 na terceira. Na quarta partida, ele marcou o triplo de gols da segunda partida. Quantos gols ele marcou na quarta partida?',
    options: ['5 gols', '6 gols', '9 gols', '12 gols'],
    correctAnswer: 1,
    parameters: { a: 1.4, b: 0.2, c: 0.18 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['multiplicação', 'interpretação'],
    createdAt: '2024-05-21T10:10:00Z'
  },
  {
    id: 'q-mat4-12',
    code: 'MAT4-EF-012',
    text: 'Decomponha o número 3.456 em suas ordens.',
    options: ['300 + 400 + 50 + 6', '3000 + 40 + 50 + 6', '3000 + 400 + 50 + 6', '3000 + 400 + 5 + 60'],
    correctAnswer: 2,
    parameters: { a: 1.6, b: -0.7, c: 0.15 },
    subject: 'Matemática',
    descriptor: 'EF04MA06',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['decomposição', 'sistema decimal'],
    createdAt: '2024-05-21T10:11:00Z'
  },
  {
    id: 'q-mat4-13',
    code: 'MAT4-EF-013',
    text: 'Se 1 metro tem 100 centímetros, quantos centímetros tem em 4 metros e meio?',
    options: ['405 cm', '450 cm', '4.500 cm', '540 cm'],
    correctAnswer: 1,
    parameters: { a: 1.5, b: 0.8, c: 0.1 },
    subject: 'Matemática',
    descriptor: 'EF04MA20',
    difficulty: 'Difícil',
    author: 'Prof. Lensis AI',
    tags: ['medidas', 'conversão', 'comprimento'],
    createdAt: '2024-05-21T10:12:00Z'
  },
  {
    id: 'q-mat4-14',
    code: 'MAT4-EF-014',
    text: 'Uma caixa de bombons tem 24 unidades. Se 1/3 dos bombons são de morango, quantos bombons de morango existem na caixa?',
    options: ['6 bombons', '8 bombons', '12 bombons', '16 bombons'],
    correctAnswer: 1,
    parameters: { a: 1.7, b: 1.0, c: 0.1 },
    subject: 'Matemática',
    descriptor: 'EF04MA09',
    difficulty: 'Difícil',
    author: 'Prof. Lensis AI',
    tags: ['frações', 'problema', 'divisão'],
    createdAt: '2024-05-21T10:13:00Z'
  },
  {
    id: 'q-mat4-15',
    code: 'MAT4-EF-015',
    text: 'A soma de dois números é 540. Um dos números é 285. Qual é o outro número?',
    options: ['255', '265', '355', '825'],
    correctAnswer: 0,
    parameters: { a: 1.1, b: -0.9, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA03',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['subtração', 'operação inversa'],
    createdAt: '2024-05-21T10:14:00Z'
  },
  {
    id: 'q-mat4-16',
    code: 'MAT4-EF-016',
    text: 'Qual é o resultado da multiplicação 308 x 5?',
    options: ['1.500', '1.540', '1.504', '1.640'],
    correctAnswer: 1,
    parameters: { a: 1.3, b: -0.4, c: 0.18 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['multiplicação', 'cálculo'],
    createdAt: '2024-05-21T10:15:00Z'
  },
  {
    id: 'q-mat4-17',
    code: 'MAT4-EF-017',
    text: 'Mariana está em um parque de diversões. Para chegar na roda-gigante, ela precisa andar 3 quadras para frente e 2 quadras para a direita a partir da entrada. Qual é a coordenada da roda-gigante, se a entrada é o ponto (0,0)?',
    options: ['(2, 3)', '(3, 0)', '(3, 2)', '(0, 2)'],
    correctAnswer: 2,
    parameters: { a: 1.4, b: 0.3, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA17',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['geometria', 'localização', 'coordenadas'],
    createdAt: '2024-05-21T10:16:00Z'
  },
  {
    id: 'q-mat4-18',
    code: 'MAT4-EF-018',
    text: 'Um terreno retangular mede 25 metros de comprimento por 10 metros de largura. Qual é o perímetro desse terreno?',
    options: ['35 metros', '60 metros', '70 metros', '250 metros'],
    correctAnswer: 2,
    parameters: { a: 1.6, b: 1.2, c: 0.15 },
    subject: 'Matemática',
    descriptor: 'EF04MA20',
    difficulty: 'Difícil',
    author: 'Prof. Lensis AI',
    tags: ['perímetro', 'geometria', 'medidas'],
    createdAt: '2024-05-21T10:17:00Z'
  },
  {
    id: 'q-mat4-19',
    code: 'MAT4-EF-019',
    text: 'A tabela mostra os pontos de 4 times em um campeonato. Qual time fez mais pontos?',
    options: ['Time A (15 pts)', 'Time B (22 pts)', 'Time C (18 pts)', 'Time D (20 pts)'],
    correctAnswer: 1,
    parameters: { a: 1.0, b: -1.8, c: 0.25 },
    subject: 'Matemática',
    descriptor: 'EF04MA27',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['tabelas', 'leitura de dados'],
    createdAt: '2024-05-21T10:18:00Z'
  },
  {
    id: 'q-mat4-20',
    code: 'MAT4-EF-020',
    text: 'Qual é o maior número que pode ser formado com os algarismos 4, 1, 8 e 5, sem repeti-los?',
    options: ['1.458', '5.841', '8.541', '8.451'],
    correctAnswer: 2,
    parameters: { a: 1.5, b: -0.1, c: 0.18 },
    subject: 'Matemática',
    descriptor: 'EF04MA06',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['sistema decimal', 'ordenação'],
    createdAt: '2024-05-21T10:19:00Z'
  },
  {
    id: 'q-mat4-21',
    code: 'MAT4-EF-021',
    text: 'Uma floricultura vendeu 2.345 rosas em um mês e 1.890 cravos no mesmo período. Qual a diferença entre a quantidade de rosas e cravos vendidos?',
    options: ['455', '555', '1.555', '4.235'],
    correctAnswer: 0,
    parameters: { a: 1.2, b: -0.5, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA03',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['subtração', 'problema'],
    createdAt: '2024-05-21T10:20:00Z'
  },
  {
    id: 'q-mat4-22',
    code: 'MAT4-EF-022',
    text: 'Um pacote de bolachas custa R$ 3,50. Quanto custarão 5 pacotes?',
    options: ['R$ 15,00', 'R$ 16,50', 'R$ 17,50', 'R$ 18,00'],
    correctAnswer: 2,
    parameters: { a: 1.4, b: 0.0, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA22',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['multiplicação', 'sistema monetário'],
    createdAt: '2024-05-21T10:21:00Z'
  },
  {
    id: 'q-mat4-23',
    code: 'MAT4-EF-023',
    text: 'Se hoje é terça-feira, que dia da semana será daqui a 10 dias?',
    options: ['Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'],
    correctAnswer: 1,
    parameters: { a: 1.3, b: 0.4, c: 0.15 },
    subject: 'Matemática',
    descriptor: 'EF04MA20',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['calendário', 'tempo'],
    createdAt: '2024-05-21T10:22:00Z'
  },
  {
    id: 'q-mat4-24',
    code: 'MAT4-EF-024',
    text: 'Dos 30 alunos de uma sala, 1/5 faltou à aula hoje. Quantos alunos faltaram?',
    options: ['5 alunos', '6 alunos', '10 alunos', '15 alunos'],
    correctAnswer: 1,
    parameters: { a: 1.6, b: 0.9, c: 0.1 },
    subject: 'Matemática',
    descriptor: 'EF04MA09',
    difficulty: 'Difícil',
    author: 'Prof. Lensis AI',
    tags: ['frações', 'problema'],
    createdAt: '2024-05-21T10:23:00Z'
  },
  {
    id: 'q-mat4-25',
    code: 'MAT4-EF-025',
    text: 'Um padeiro fez 3 fornadas de pães. Em cada fornada, saíram 18 pães. Ele já vendeu 40 pães. Quantos pães ainda restam para vender?',
    options: ['14 pães', '24 pães', '54 pães', '94 pães'],
    correctAnswer: 0,
    parameters: { a: 1.8, b: 1.5, c: 0.1 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Difícil',
    author: 'Prof. Lensis AI',
    tags: ['multiplicação', 'subtração', 'problema'],
    createdAt: '2024-05-21T10:24:00Z'
  },
  {
    id: 'q-mat4-26',
    code: 'MAT4-EF-026',
    text: 'Qual é o resultado da divisão 480 ÷ 4?',
    options: ['100', '110', '120', '140'],
    correctAnswer: 2,
    parameters: { a: 1.2, b: -0.7, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA05',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['divisão', 'cálculo'],
    createdAt: '2024-05-21T10:25:00Z'
  },
  {
    id: 'q-mat4-27',
    code: 'MAT4-EF-027',
    text: 'Uma pirâmide de base quadrada tem quantas faces?',
    options: ['4 faces', '5 faces', '6 faces', '8 faces'],
    correctAnswer: 1,
    parameters: { a: 1.5, b: 0.6, c: 0.18 },
    subject: 'Matemática',
    descriptor: 'EF04MA17',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['geometria', 'sólidos geométricos'],
    createdAt: '2024-05-21T10:26:00Z'
  },
  {
    id: 'q-mat4-28',
    code: 'MAT4-EF-028',
    text: 'No gráfico de colunas de animais de estimação, os cachorros têm 15 votos e os gatos têm 10. Quantos votos os cachorros tiveram a mais que os gatos?',
    options: ['5 votos', '10 votos', '15 votos', '25 votos'],
    correctAnswer: 0,
    parameters: { a: 1.1, b: -1.3, c: 0.25 },
    subject: 'Matemática',
    descriptor: 'EF04MA27',
    difficulty: 'Fácil',
    author: 'Prof. Lensis AI',
    tags: ['gráficos', 'comparação'],
    createdAt: '2024-05-21T10:27:00Z'
  },
  {
    id: 'q-mat4-29',
    code: 'MAT4-EF-029',
    text: 'Uma corrida tem um percurso de 5.000 metros. Se um atleta já correu 3.250 metros, quantos metros ainda faltam para ele completar a prova?',
    options: ['1.250 metros', '1.750 metros', '2.250 metros', '2.750 metros'],
    correctAnswer: 1,
    parameters: { a: 1.3, b: -0.2, c: 0.2 },
    subject: 'Matemática',
    descriptor: 'EF04MA03',
    difficulty: 'Médio',
    author: 'Prof. Lensis AI',
    tags: ['subtração', 'medidas'],
    createdAt: '2024-05-21T10:28:00Z'
  },
  {
    id: 'q-mat4-30',
    code: 'MAT4-EF-030',
    text: 'Qual das frações abaixo é equivalente a 1/2?',
    options: ['2/3', '3/4', '4/8', '1/4'],
    correctAnswer: 2,
    parameters: { a: 1.7, b: 1.1, c: 0.15 },
    subject: 'Matemática',
    descriptor: 'EF04MA09',
    difficulty: 'Difícil',
    author: 'Prof. Lensis AI',
    tags: ['frações', 'equivalência'],
    createdAt: '2024-05-21T10:29:00Z'
  }
];

export const MOCK_EXAMS: Exam[] = [
  {
    id: 'exam-1',
    title: 'Simulado TRI - Nivelamento Matemática',
    questions: MOCK_QUESTIONS,
    teacherId: 'user-3',
    schoolId: 'school-1',
    createdAt: new Date().toISOString(),
    code: 'MATH24',
    targetClassId: 'class-A',
    timeLimitMinutes: 60,
    displayMode: 'SINGLE_PER_PAGE'
  },
  {
    id: 'exam-2',
    title: 'Avaliação Diagnóstica de Ciências',
    questions: MOCK_QUESTIONS.slice(0, 5), // Exemplo usando apenas algumas
    teacherId: 'user-6',
    schoolId: 'school-2',
    createdAt: new Date().toISOString(),
    code: 'CIEN09',
    targetClassId: 'class-B',
    timeLimitMinutes: 45,
    displayMode: 'ALL_IN_PAGE'
  }
];

export const GRADE_LEVELS: GradeLevel[] = [
  '1º Ano', '2º Ano', '3º Ano', '4º Ano', '5º Ano', '6º Ano', '7º Ano', '8º Ano', '9º Ano',
  '1ª Série EM', '2ª Série EM', '3ª Série EM'
];

export const SHIFTS: Shift[] = ['Matutino', 'Vespertino', 'Noturno', 'Integral'];

# Guia de Implantação: Lensis na Cloudflare Pages + Supabase

Este guia detalha o processo completo para implantar a aplicação Lensis em um ambiente de produção real, de forma gratuita e escalável.

**Arquitetura de Implantação:**
- **Banco de Dados:** Supabase (PostgreSQL)
- **Hospedagem Frontend (CI/CD):** Cloudflare Pages

---

### Parte 1: Configuração do Banco de Dados (Supabase)

O Supabase será nossa base de dados. Vamos criar o projeto, as tabelas e inserir os dados iniciais.

**1. Crie um Projeto no Supabase:**
   - Acesse [supabase.com](https://supabase.com/) e crie uma conta.
   - Crie uma nova Organização e um novo Projeto.
   - Guarde a **senha do seu banco de dados** em um local seguro.
   - Escolha uma região próxima aos seus usuários (ex: `sa-east-1` para São Paulo).

**2. Obtenha suas Chaves de API:**
   - No painel do seu projeto, vá para **Project Settings (ícone de engrenagem) > API**.
   - Você precisará de duas informações:
     - **Project URL** (URL do Projeto)
     - **Project API Keys > `anon` `public`** (Chave de API anônima)
   - Guarde esses dois valores. Eles serão usados nas variáveis de ambiente.

**3. Crie as Tabelas do Banco de Dados:**
   - No painel do projeto, vá para **SQL Editor** no menu lateral.
   - Clique em **+ New query**.
   - Copie **TODO** o código SQL abaixo, cole no editor e clique em **RUN**. Isso criará todas as tabelas necessárias e inserirá os dados de exemplo.

```sql
-- Criar Tabela de Escolas (Schools)
CREATE TABLE schools (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    logoUrl TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar Tabela de Turmas (Classes)
CREATE TABLE classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    school_id TEXT REFERENCES schools(id) ON DELETE CASCADE,
    grade TEXT NOT NULL,
    shift TEXT NOT NULL,
    teacher_ids TEXT[],
    student_ids TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar Tabela de Usuários (Users)
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    registration TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL,
    password TEXT,
    school_id TEXT REFERENCES schools(id),
    class_id TEXT REFERENCES classes(id),
    grade_level TEXT,
    shift TEXT,
    school_ids TEXT[],
    class_ids TEXT[],
    grade_levels TEXT[],
    shifts TEXT[],
    disciplines TEXT[],
    biometric_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Criar Tabela de Tentativas de Prova (Exam Attempts)
CREATE TABLE exam_attempts (
    id TEXT PRIMARY KEY,
    exam_id TEXT NOT NULL,
    student_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    school_id TEXT REFERENCES schools(id) ON DELETE CASCADE,
    class_id TEXT REFERENCES classes(id) ON DELETE CASCADE,
    responses INT[],
    score_tri REAL NOT NULL,
    correct_count INT NOT NULL,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    time_taken_seconds INT NOT NULL
);

-- INSERIR DADOS INICIAIS (MOCK DATA)

-- Inserir Escolas
INSERT INTO schools (id, name, city) VALUES
('school-1', 'Colégio Alpha', 'São Paulo'),
('school-2', 'Instituto Beta', 'Rio de Janeiro');

-- Inserir Turmas
INSERT INTO classes (id, name, school_id, grade, shift, teacher_ids, student_ids) VALUES
('class-A', '3º Ano Médio - A', 'school-1', '3ª Série EM', 'Matutino', ARRAY['user-3'], ARRAY['user-4', 'user-12']),
('class-B', '9º Ano Fundamental - B', 'school-2', '9º Ano', 'Vespertino', ARRAY['user-6', 'user-11'], ARRAY['user-7']);

-- Inserir Usuários
INSERT INTO users (id, registration, name, email, role, password, school_id, class_id, grade_level, shift, school_ids, class_ids, disciplines, grade_levels, shifts) VALUES
('user-1', 'ADM-001', 'Admin Lensis Master', 'master@lensis.com', 'SYSTEM_DIRECTOR', '123', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('user-8', 'ADM-002', 'Gestora Ana Clara', 'ana.clara@lensis.com', 'SYSTEM_DIRECTOR', '123', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('user-2', 'DIR-101', 'Diretor Ricardo Alpha', 'diretoria@alpha.com', 'DIRECTOR', '123', 'school-1', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('user-5', 'DIR-102', 'Diretora Silvia Beta', 'diretoria@beta.com', 'DIRECTOR', '123', 'school-2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('user-3', 'PRF-501', 'Prof. João Silva', 'joao@alpha.com', 'TEACHER', '123', NULL, NULL, NULL, NULL, ARRAY['school-1'], ARRAY['class-A'], ARRAY['Matemática', 'Física'], ARRAY['3ª Série EM'], ARRAY['Matutino']),
('user-6', 'PRF-502', 'Profa. Maria Helena', 'maria.helena@beta.com', 'TEACHER', '123', NULL, NULL, NULL, NULL, ARRAY['school-2'], ARRAY['class-B'], ARRAY['Ciências', 'Biologia'], ARRAY['9º Ano'], ARRAY['Vespertino']),
('user-11', 'PRF-503', 'Prof. André Souza', 'andre@beta.com', 'TEACHER', '123', NULL, NULL, NULL, NULL, ARRAY['school-2'], ARRAY['class-B'], ARRAY['História'], ARRAY['9º Ano'], ARRAY['Vespertino']),
('user-4', 'ALU-001', 'Carlos Oliveira', 'carlos@estudante.com', 'STUDENT', '123', 'school-1', 'class-A', '3ª Série EM', 'Matutino', NULL, NULL, NULL, NULL, NULL),
('user-7', 'ALU-002', 'Julia Santos', 'julia@estudante.com', 'STUDENT', '123', 'school-2', 'class-B', '9º Ano', 'Vespertino', NULL, NULL, NULL, NULL, NULL),
('user-12', 'ALU-003', 'Roberto Almeida', 'roberto@estudante.com', 'STUDENT', '123', 'school-1', 'class-A', '3ª Série EM', 'Matutino', NULL, NULL, NULL, NULL, NULL);
```

---

### Parte 2: Implantação na Cloudflare Pages

A Cloudflare Pages fará o build e a hospedagem do nosso site de forma automática a cada `push`.

**1. Conecte seu Repositório Git:**
   - Acesse o [Painel da Cloudflare](https://dash.cloudflare.com/).
   - No menu, vá em **Workers & Pages**.
   - Clique em **Create application > Pages > Connect to Git**.
   - Conecte sua conta do GitHub (ou GitLab) e autorize o acesso.
   - Selecione o repositório da aplicação Lensis.

**2. Configure o Build do Projeto:**
   - Após selecionar o repositório, você verá a tela de configuração do build. Use as seguintes configurações:
     - **Production branch:** `main` (ou a branch que você usa como principal)
     - **Framework preset:** `Vite` (Cloudflare deve detectar isso automaticamente)
     - **Build command:** `npm run build`
     - **Build output directory:** `dist`

**3. Configure as Variáveis de Ambiente:**
   - Esta é a etapa mais importante. Ela conecta seu site ao Supabase e ao Gemini.
   - Na mesma tela de configuração, clique em **Environment variables (advanced)**.
   - Adicione as 3 variáveis a seguir, substituindo os valores pelos que você guardou:

     - **Nome da Variável:** `VITE_SUPABASE_URL`
       - **Valor:** *Cole aqui a "Project URL" do seu Supabase.*

     - **Nome da Variável:** `VITE_SUPABASE_ANON_KEY`
       - **Valor:** *Cole aqui a chave "anon public" do seu Supabase.*

     - **Nome da Variável:** `VITE_GEMINI_API_KEY`
       - **Valor:** *Cole aqui a sua chave da API do Google Gemini.*

**4. Inicie o Deploy:**
   - Clique em **Save and Deploy**.
   - A Cloudflare irá buscar seu código, instalar as dependências, executar o build e implantar o site.
   - Você pode acompanhar o progresso em tempo real.

---

### Conclusão

Após o primeiro deploy, sua aplicação Lensis estará no ar! Você receberá um URL único da Cloudflare (ex: `lensis.pages.dev`).

**Fluxo de Trabalho Contínuo:**
- A partir de agora, toda vez que você fizer um `git push` para a sua branch `main`, a Cloudflare Pages irá automaticamente iniciar um novo build e atualizar sua aplicação no ar, sem que você precise fazer mais nada.
- Se precisar alterar alguma chave de API, basta atualizar o valor nas variáveis de ambiente no painel da Cloudflare Pages e fazer um novo deploy.

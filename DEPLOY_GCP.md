
# Guia de Implantação: Lensis no Google Cloud Platform (GCP)

Este guia detalha o processo para implantar a aplicação Lensis de forma automatizada e segura no GCP, utilizando App Engine, Cloud Build e Secret Manager.

**Arquitetura de Deploy:**
- **Hospedagem:** Google App Engine (Standard Environment)
- **CI/CD:** Google Cloud Build
- **Gerenciamento de Segredos:** Google Secret Manager

---

### Pré-requisitos

1.  **Conta GCP:** Você precisa de uma conta no Google Cloud com um projeto criado e o faturamento ativado.
2.  **`gcloud` CLI:** [Instale e configure a CLI do Google Cloud](https://cloud.google.com/sdk/docs/install) na sua máquina local.
3.  **Repositório Git:** Seu código precisa estar em um repositório no GitHub, Bitbucket ou Cloud Source Repositories.

---

### Passo 1: Habilitar as APIs Necessárias

No seu projeto GCP, você precisa habilitar as APIs para os serviços que vamos usar.

1.  Vá para o [Console do GCP](https://console.cloud.google.com/).
2.  No menu de navegação, vá para **APIs e Serviços > Biblioteca**.
3.  Procure e habilite as seguintes APIs, uma por uma:
    -   **App Engine Admin API**
    -   **Cloud Build API**
    -   **Secret Manager API**
    -   **Cloud Resource Manager API**

---

### Passo 2: Configurar o Secret Manager

Vamos armazenar todas as suas chaves de API e credenciais de forma segura.

1.  No menu de navegação, vá para **Segurança > Secret Manager**.
2.  Clique em **Criar secret**.
3.  Crie os três segredos a seguir. Para cada um, dê o nome exato e cole o valor correspondente no campo "Valor do secret".

    -   **Nome:** `GEMINI_API_KEY`
        -   **Valor:** Sua chave da API do Google Gemini.

    -   **Nome:** `SUPABASE_URL`
        -   **Valor:** A URL do seu projeto Supabase.

    -   **Nome:** `SUPABASE_ANON_KEY`
        -   **Valor:** Sua chave pública (`anon key`) do Supabase.

---

### Passo 3: Configurar o App Engine

A primeira implantação precisa criar a aplicação do App Engine.

1.  No terminal, autentique-se com a `gcloud` CLI:
    ```bash
    gcloud auth login
    ```
2.  Configure o projeto que você deseja usar:
    ```bash
    gcloud config set project SEU_ID_DO_PROJETO
    ```
3.  Crie a aplicação do App Engine. Você será solicitado a escolher uma região. Escolha a mais próxima de seus usuários (ex: `southamerica-east1` para São Paulo).
    ```bash
    gcloud app create
    ```

---

### Passo 4: Configurar o Cloud Build (CI/CD)

Esta etapa conecta seu repositório Git ao GCP para automação.

1.  No menu de navegação, vá para **CI/CD > Cloud Build > Triggers**.
2.  Clique em **Criar gatilho**.
3.  Dê um nome ao gatilho (ex: `deploy-main`).
4.  Em **Evento**, selecione **Enviar para uma ramificação**.
5.  Em **Origem**, conecte seu repositório (GitHub, etc.) e selecione o repositório do seu projeto.
6.  Em **Configuração da ramificação**, no campo **Ramificação**, digite `^main$`. Isso fará o trigger disparar a cada push na branch `main`.
7.  Em **Configuração**, selecione **Arquivo de configuração do Cloud Build (yaml ou json)**.
8.  No campo **Localização**, verifique se está apontando para o seu repositório e se o caminho do arquivo está como `cloudbuild.yaml`.
9.  Clique em **Criar**.

**Conceder permissões ao Cloud Build:**

O Cloud Build precisa de permissão para acessar os segredos e para implantar no App Engine.

1.  Vá para **IAM e admin > IAM**.
2.  Encontre a conta de serviço do Cloud Build. O e-mail terá o formato: `[PROJECT_NUMBER]@cloudbuild.gserviceaccount.com`.
3.  Clique no ícone de lápis para editar as permissões dessa conta.
4.  Clique em **Adicionar outro papel** e adicione os seguintes papéis:
    -   **Acessor de secrets do Secret Manager** (para ler as chaves de API)
    -   **Administrador do App Engine** (para poder fazer o deploy)
    -   **Usuário da conta de serviço** (permissão necessária para atuar como a conta de serviço do App Engine)
5.  Clique em **Salvar**.

---

### Passo 5: Fazer o Deploy

Com tudo configurado, você tem duas opções:

**A. Deploy Automático (Recomendado):**
   - Faça um `git push` para a sua branch `main`.
   - Vá para o painel do **Cloud Build** e você verá um novo build em execução.
   - Ao final, sua aplicação estará disponível no URL fornecido pelo App Engine (ex: `https://seu-projeto-id.uc.r.appspot.com`).

**B. Deploy Manual (Para testes):**
   - Se quiser testar o deploy manualmente pela primeira vez, execute o seguinte comando na raiz do seu projeto:
     ```bash
     gcloud app deploy
     ```
   - Este comando lerá o `app.yaml` e implantará o conteúdo do seu diretório (respeitando o `.gcloudignore`).

---

### Conclusão

Agora você tem um sistema de deploy totalmente automatizado. Toda vez que você enviar código para a branch `main`, o Cloud Build cuidará de construir e atualizar sua aplicação no App Engine, usando sempre as credenciais mais recentes do Secret Manager, garantindo um processo seguro e eficiente.

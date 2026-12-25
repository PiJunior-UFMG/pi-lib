# WSL no Windows: um ambiente Linux integrado ao terminal e ao VS Code

!!! tip "Só quer instalar?"
    Siga a [etapa deste assunto no guia visual](instalacao-visual.md#1-wsl-so-no-windows), com um print por passo. Esta página traz a explicação completa.

!!! info "Para quem é este guia"
    Para trainees e membros da Pi Júnior que usam **Windows 10 ou 11** e querem desenvolver em um
    ambiente Linux sem precisar de outro computador, de dual boot ou de uma máquina virtual completa.

    **No trainee, o uso do WSL é obrigatório no Windows.** Os demais guias da Pi lib partem dele: depois de
    instalar, siga sempre as instruções de **Linux**, no terminal do Ubuntu.

    **Tempo estimado:** de 30 a 45 minutos (a maior parte é download e reinicialização).

**Ao final, você será capaz de:**

- explicar o que é o WSL e por que a Pi Júnior o adota;
- instalar o WSL com uma distribuição Linux e criar seu usuário;
- abrir o Linux pelo Windows Terminal;
- abrir projetos do Linux no VS Code com o comando `code .`.

---

## 1. O que é o WSL

O **WSL** (*Windows Subsystem for Linux*, ou Subsistema do Windows para Linux) permite instalar uma
distribuição Linux (como Ubuntu ou Debian) e usar ferramentas de linha de comando do Linux
**diretamente no Windows**, sem alterar o sistema e sem precisar de dual boot.

Na prática, você ganha um terminal Linux de verdade (`bash`, `apt`, `git`, `python3`, `curl`...) ao lado
dos seus programas do Windows, como o navegador, o VS Code e o Explorador de Arquivos.

!!! note "Analogia"
    Pense no WSL como **um apartamento Linux dentro da sua casa Windows**: tem entrada própria
    (o terminal), móveis próprios (programas e arquivos do Linux) e uma porta interna que liga os dois
    (acesso aos arquivos e ao VS Code).

---

## 2. Como o WSL funciona

### Virtualização leve e kernel Linux

A versão atual, o **WSL 2**, roda o Linux em uma **máquina virtual leve** gerenciada pelo próprio Windows,
com um **kernel Linux real**. Isso é diferente de uma máquina virtual tradicional (VirtualBox, VMware):

- ela **inicia em segundos** e não exige que você configure disco, memória ou janela de vídeo;
- o Windows cuida dos recursos automaticamente;
- como o kernel é o do Linux, os programas rodam como em um servidor Linux, com compatibilidade completa.

A versão anterior, o WSL 1, traduzia chamadas do Linux para o Windows, sem kernel Linux, e tem mais
limitações de compatibilidade. **Instalações novas usam o WSL 2 por padrão** e é a versão que recomendamos.

### Sistema de arquivos compartilhado

O Linux do WSL tem o seu próprio sistema de arquivos, e os dois lados enxergam um ao outro:

```text
Windows 10/11
├── Windows Terminal, VS Code, navegador, Explorador de Arquivos
└── WSL 2 (máquina virtual leve, gerenciada pelo Windows)
    ├── Kernel Linux
    ├── Distribuição (Ubuntu): bash, apt, git, python...
    ├── Arquivos do Linux:  /home/seu-usuario
    └── Discos do Windows montados em:  /mnt/c, /mnt/d, ...
```

| De onde | Como acessar o outro lado |
|---------|---------------------------|
| **Linux, para arquivos do Windows** | pelo caminho `/mnt/c/...` (o disco `C:` do Windows) |
| **Windows, para arquivos do Linux** | pelo Explorador de Arquivos, no caminho `\\wsl$\Ubuntu` (ou `\\wsl.localhost\Ubuntu`). Atalho: dentro do Linux, rode `explorer.exe .` |

!!! warning "Cuidado com a localização dos projetos"
    Acessar arquivos do Windows pelo Linux (`/mnt/c/...`) é **bem mais lento** do que usar os arquivos
    do próprio Linux (`~`). Guarde os seus projetos de desenvolvimento **dentro do Linux**
    (por exemplo, em `~/projetos`). Veja a seção 8.

---

## 3. Por que a Pi Júnior adota o WSL

- **Paridade com produção:** os servidores onde nossos projetos rodam (scrapers agendados, dashboards,
  chatbots e agentes de IA) são Linux. Desenvolver em Linux reduz o "na minha máquina funciona".
- **Ferramentas de linha de comando:** `bash`, `grep`, `curl`, `ssh`, `make` e o gerenciador de pacotes
  `apt` funcionam como na documentação, sem adaptações.
- **Um só jeito de seguir os tutoriais:** os comandos da documentação (por exemplo, `source .venv/bin/activate`)
  funcionam do mesmo jeito para todo o time, independentemente do sistema operacional.
- **Integração com o dia a dia:** continua usando o VS Code e o Windows Terminal que você já conhece.
- **Sem custo e sem reinstalar nada:** vem do próprio Windows e convive com o seu sistema atual.

---

## 4. Antes de começar

Você precisa de:

- **Windows 11**, ou **Windows 10 versão 2004 ou superior (build 19041 ou superior)**.
  Para conferir, aperte `Win + R`, digite `winver` e pressione Enter.
- Permissão de **administrador** no computador.
- **Virtualização ativada** na BIOS/UEFI (a opção costuma se chamar *Intel VT-x*, *AMD-V* ou *SVM*).
  Na maioria dos computadores ela já vem ativada; se a instalação reclamar disso, veja a seção 10.
- Conexão com a internet e alguns GB de espaço livre.

!!! tip "Já tenho o WSL"
    Se você já usa WSL, pule para a seção 6 e confira apenas a versão (`wsl --list --verbose`, seção 5.4).

---

## 5. Instalação e configuração inicial

### 5.1 Instalar o WSL

1. Clique com o botão direito no menu Iniciar e abra o **Terminal (Administrador)** ou o
   **Windows PowerShell (Administrador)**.
2. Rode:

    ```powershell
    wsl --install
    ```

    Esse comando ativa os recursos necessários do Windows e instala a distribuição **Ubuntu** por padrão.

3. **Reinicie o computador** quando o comando terminar.

!!! note "O comando mostrou um texto de ajuda?"
    Isso acontece quando o WSL já está instalado. Nesse caso, veja as distribuições disponíveis e instale
    a que quiser: `wsl --list --online` e depois `wsl --install -d Ubuntu`.

### 5.2 Conferir a distribuição

Use o **Ubuntu**, que é a distribuição padrão do WSL e a única usada nos guias da Pi Júnior. Se ele não foi
instalado na etapa anterior, rode:

```powershell
wsl --list --online          # mostra as distribuições disponíveis
wsl --install -d Ubuntu      # instala o Ubuntu
```

!!! tip "A instalação parou em 0%?"
    Tente baixar a distribuição antes de instalar: `wsl --install --web-download -d Ubuntu`.

### 5.3 Criar o usuário do Linux

Depois de reiniciar, a janela do Ubuntu abre sozinha e termina a instalação (pode levar alguns minutos).
Ela pede:

1. **Nome de usuário UNIX**: use letras minúsculas, sem espaços e sem acentos (ex.: `ivan`). Não precisa ser
   igual ao usuário do Windows.
2. **Senha**: ao digitar, **nada aparece na tela** (nem asteriscos). É normal. Digite a senha, aperte
   Enter e repita para confirmar.

!!! warning "Anote a senha"
    Você usará essa senha toda vez que rodar um comando com `sudo` (comandos de administrador do Linux).
    Ela é independente da senha do Windows.

Se a janela não abrir sozinha, procure **Ubuntu** no menu Iniciar.

### 5.4 Conferir a instalação

No PowerShell, rode:

```powershell
wsl --list --verbose
```

A saída deve ser parecida com esta, com a coluna **VERSION** igual a **2**:

```text
  NAME      STATE           VERSION
* Ubuntu    Running         2
```

Se aparecer `1`, converta para a versão 2 com `wsl --set-version Ubuntu 2`.

### 5.5 Atualizar e instalar as ferramentas básicas

Dentro do terminal do Ubuntu (não no PowerShell), rode:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl openssh-client build-essential
```

O Python não entra nessa lista: ele é instalado pelo [uv](python-uv.md), em uma etapa seguinte.

Depois, configure o Git **dentro do Linux** (se você já tem o Git no Windows, ele é separado e não será usado):

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu.email@exemplo.com"
git config --global init.defaultBranch main
```

Para conferir que tudo está certo:

```bash
cat /etc/os-release     # mostra a distribuição (Ubuntu)
git --version
```

---

## 6. Integração com o Windows Terminal

O **Windows Terminal** é o terminal moderno do Windows, com abas e vários perfis (PowerShell, Prompt de
Comando, Ubuntu...). No Windows 11, costuma já vir instalado; no Windows 10, instale pela Microsoft Store.

1. Abra o **Windows Terminal**.
2. Clique na setinha (`⌄`) ao lado do botão de nova aba. Depois de instalar o WSL, aparece um perfil com o
   nome da sua distribuição (por exemplo, **Ubuntu**). Clique nele para abrir uma aba com o Linux.
3. (Opcional) Para abrir o Ubuntu sempre que iniciar o Terminal: **Configurações → Inicialização →
   Perfil padrão** e escolha **Ubuntu**.

!!! tip "Do PowerShell para o Linux"
    Em uma aba de PowerShell, o comando `wsl` entra no Linux, e o comando `exit` volta. Por padrão, o Linux
    abre na mesma pasta em que você estava no Windows (aparece como `/mnt/c/...`). Para ir direto à sua
    pasta no Linux, use `wsl ~`, ou rode `cd ~` depois de entrar.

---

## 7. Integração com o VS Code

O VS Code roda no Windows (a interface), enquanto o terminal, o Python e as ferramentas rodam no Linux.
A extensão oficial faz a ponte entre os dois.

### 7.1 Instalar o VS Code e a extensão

1. Instale o **Visual Studio Code no Windows** (não dentro do Linux), pelo site oficial:
   <https://code.visualstudio.com/>. No instalador, mantenha marcada a opção que **adiciona o VS Code ao
   PATH**.
2. Abra o VS Code e vá em **Extensões** (`Ctrl + Shift + X`).
3. Procure por **WSL** (publicada pela **Microsoft**; antigamente se chamava *Remote - WSL*) e clique em
   **Instalar**.

### 7.2 Abrir um projeto do Linux no VS Code

No terminal do Ubuntu:

```bash
mkdir -p ~/projetos/meu-projeto
cd ~/projetos/meu-projeto
code .
```

- Na **primeira vez**, o VS Code baixa e instala automaticamente um pequeno componente dentro do Linux
  (o *VS Code Server*). Aguarde alguns instantes.
- A janela do VS Code abre com o texto **WSL: Ubuntu** no canto inferior esquerdo. Isso indica que você está
  editando e executando dentro do Linux.
- O terminal integrado do VS Code (`Ctrl + '`) já abre o `bash` do Linux, na pasta do projeto.

!!! success "Como saber que deu certo"
    Dentro do terminal do VS Code, rode `uname -a`. A resposta deve mencionar **Linux** (e não Windows).

### 7.3 Outra forma de conectar

Se você já está no VS Code (aberto pelo Windows), aperte `F1` e use um destes comandos:

- **WSL: Connect to WSL**: conecta a uma janela nova, ligada ao Linux;
- **WSL: Open Folder in WSL...**: abre uma pasta do Linux.

### 7.4 Extensões dentro do WSL

Algumas extensões (como a de **Python**) precisam ser instaladas **dentro do WSL**. Com o projeto aberto no
modo WSL, abra as Extensões e clique em **Instalar em WSL: Ubuntu** nas que você usa.

---

## 8. Boas práticas

- **Projetos dentro do Linux:** guarde-os em `~/projetos`, não em `/mnt/c/...`. É mais rápido e evita problemas
  de permissões e de maiúsculas e minúsculas nos nomes de arquivos.
- **Clone dentro do WSL:** rode `git clone` no terminal do Ubuntu e use o Git do Linux para esse projeto.
  Alternar entre o Git do Windows e o do WSL no mesmo repositório gera avisos de quebra de linha.
- **Abra os arquivos pelo Windows quando precisar:** dentro do Linux, `explorer.exe .` abre a pasta atual no
  Explorador de Arquivos.
- **Ferramentas dentro do WSL:** instale Git, `uv` e Docker no Ubuntu, e não no Windows. A exceção é o VS Code.
- **Ambientes Python:** crie com o [uv](python-uv.md), dentro da pasta do projeto.
- **Mantenha atualizado:** de vez em quando, rode `wsl --update` no PowerShell e `sudo apt update && sudo apt upgrade`
  no Ubuntu.

---

## 9. Comandos úteis

Rode no **PowerShell** (Windows):

| Comando | O que faz |
|---------|-----------|
| `wsl` | Abre o Linux padrão no terminal atual. |
| `wsl ~` | Abre o Linux direto na sua pasta pessoal. |
| `wsl --list --verbose` (ou `wsl -l -v`) | Lista as distribuições instaladas, o estado e a versão do WSL. |
| `wsl --list --online` | Mostra as distribuições disponíveis para instalar. |
| `wsl --set-default Ubuntu` | Define a distribuição padrão. |
| `wsl --update` | Atualiza o WSL. |
| `wsl --shutdown` | Desliga o WSL por completo (útil quando algo trava). |
| `wsl --status` | Mostra a configuração geral do WSL. |

!!! danger "Cuidado com `wsl --unregister`"
    O comando `wsl --unregister <Distribuição>` **apaga a distribuição e todos os arquivos dela**, sem
    possibilidade de recuperar. Antes de usar, copie para fora tudo o que for importante.

---

## 10. Problemas comuns

| Problema | O que fazer |
|----------|-------------|
| `wsl --install` mostra um texto de ajuda | O WSL já está instalado: use `wsl --list --online` e `wsl --install -d Ubuntu`. |
| Erro mencionando **virtualização** ao abrir o Ubuntu | A virtualização está desligada na BIOS/UEFI. Reinicie, entre na BIOS e ative *Intel VT-x*, *AMD-V* ou *SVM*. Se não souber como, peça ajuda ao mentor ou ao líder. |
| O computador não atende aos requisitos ou você não é administrador | Avise o mentor antes de começar a trilha, para combinar uma alternativa. |
| Instalação travada em 0% | Use `wsl --install --web-download -d Ubuntu`. |
| "Nenhuma distribuição instalada" | Rode `wsl --list --online` e depois `wsl --install -d Ubuntu`. |
| `code .` diz que o comando não foi encontrado | Instale o VS Code **no Windows**, confirme que ele foi adicionado ao PATH e **feche e reabra** o terminal. |
| O Linux está lento | Confira se o projeto está em `~/projetos` (e não em `/mnt/c`) e se a distribuição está na versão 2 (`wsl -l -v`). |
| O WSL travou ou ficou estranho | No PowerShell, rode `wsl --shutdown` e abra o Ubuntu de novo. |

---

## 11. Checklist

Marque o que você já consegue fazer:

- [ ] Meu Windows atende aos requisitos (`winver`).
- [ ] Rodei `wsl --install` e reiniciei o computador.
- [ ] Criei meu usuário e minha senha no Ubuntu.
- [ ] `wsl --list --verbose` mostra a versão **2**.
- [ ] Atualizei o Ubuntu e instalei o Git.
- [ ] Abro o Ubuntu pelo Windows Terminal.
- [ ] Instalei a extensão **WSL** no VS Code.
- [ ] Rodo `code .` em uma pasta do Linux e vejo **WSL: Ubuntu** no canto inferior esquerdo.
- [ ] Meus projetos ficam em `~/projetos`.

## 12. Próximos passos

Siga nesta ordem, sempre no terminal do Ubuntu:

1. [Terminal Bash](terminal-bash.md), até a seção 4.2.
2. [VS Code](vscode.md): extensões e Python do projeto.
3. [Git](git.md).
4. [Conectar ao GitHub](conexao-HTTPS-vs-SSH.md): chave SSH.
5. [GitHub](github.md): fork e primeiro Pull Request.
6. [Python com uv](python-uv.md), seções 5 a 7.
7. [Docker](docker.md), seção 3.

---

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [Como instalar o Linux no Windows com o WSL](https://learn.microsoft.com/windows/wsl/install) | Documentação oficial (Microsoft) | pt / en | Instalação, requisitos e comandos básicos. |
| [Boas práticas para configurar um ambiente de desenvolvimento no WSL](https://learn.microsoft.com/windows/wsl/setup/environment) | Documentação oficial (Microsoft) | pt / en | Usuário, Git, VS Code, arquivos e banco de dados. |
| [Desenvolvimento no WSL com o VS Code](https://code.visualstudio.com/docs/remote/wsl) | Documentação oficial (VS Code) | en | Detalhes da extensão WSL e do modo remoto. |

*Links verificados em: 17/12/2026*

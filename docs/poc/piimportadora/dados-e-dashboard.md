# Dados e Dashboard

O modelo de dados do Pi-Importadora (fornecedores, produtos, clientes, vendedores e compras), os dados de exemplo e o painel administrativo que mostra o catálogo, as conversas, as vendas e o consumo de IA.

---

## 1. Introdução

```mermaid
erDiagram
    User {
        int user_id PK
        string user_name
        string user_number
        string user_type "discriminador: client ou seller"
    }
    Client {
        int client_id PK "FK para User"
        datetime client_last_op
        text client_content "resumo da conversa (memória)"
    }
    Seller {
        int seller_id PK "FK para User"
        string token_id "único"
        int sup_id FK
    }
    Supplier {
        int sup_id PK
        string sup_name
        string sup_category
        string sup_number
        string sup_email
        json sup_tags "lista de tags"
    }
    Product {
        int prod_id PK
        string prod_name
        float prod_price
        int sup_id FK
        string prod_tag
    }
    Purchase {
        int pur_id PK
        int client_id FK
        int prod_id FK
        datetime occurred_datetime
    }
    User ||--o| Client : "é um"
    User ||--o| Seller : "é um"
    Supplier ||--o{ Product : "fornece"
    Supplier ||--o{ Seller : "tem"
    Client ||--o{ Purchase : "faz"
    Product ||--o{ Purchase : "aparece em"
```

| Tabela | Papel no bot |
|---|---|
| `Supplier` | Categoria e tags usadas na busca. Telefone e e-mail aparecem no recibo e no suporte. |
| `Product` | Nome, preço e `prod_tag`, o campo que a [busca por tags](tratamento-com-ia.md#42-pipeline-de-recomendacao) filtra |
| `Client` | Cadastro criado na primeira mensagem. `client_content` é a [memória de longo prazo](tratamento-com-ia.md#44-memoria-por-resumo). |
| `Seller` | Vendedor ligado a um fornecedor. Modelado para um futuro fluxo de venda, ainda sem uso no bot. |
| `Purchase` | Uma linha por produto confirmado |

### Herança polimórfica

`Client` e `Seller` compartilham nome e número, mas têm campos próprios. O SQLAlchemy resolve isso com **herança de tabelas unidas** (*joined table inheritance*): uma tabela `user` com os campos comuns e uma coluna discriminadora, e uma tabela por subtipo.

```python
class User(Base):
    __tablename__ = "user"
    user_id: Mapped[int] = mapped_column(primary_key=True)
    user_name: Mapped[str] = mapped_column(String(150))
    user_number: Mapped[str] = mapped_column(String(20))
    user_type: Mapped[str] = mapped_column(String(30))
    __mapper_args__ = {"polymorphic_identity": "user", "polymorphic_on": "user_type"}

class Client(User):
    __tablename__ = "client"
    client_id: Mapped[int] = mapped_column(ForeignKey("user.user_id"), primary_key=True)
    client_last_op: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    client_content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    purchases: Mapped[List["Purchase"]] = relationship(back_populates="client")
    __mapper_args__ = {"polymorphic_identity": "client"}
```

`DBClient(user_name="Ana", user_number="whatsapp:+55...")` grava uma linha em `user` (com `user_type="client"`) e outra em `client`, na mesma transação. Consultar `select(Client)` já traz os campos das duas tabelas.

## 2. Pré-requisitos

- `sqlalchemy` 2.x e `aiosqlite` (driver assíncrono do SQLite).
- `jinja2` para o painel.
- Opcional: `sqlite3` na linha de comando para carregar os dados de exemplo.

## 3. Configuração

```python
DATABASE_URL = "sqlite+aiosqlite:///./test.db"

engine = create_async_engine(DATABASE_URL)
AsyncSessionLocal = sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

async def get_db():                       # dependência do FastAPI
    async with AsyncSessionLocal() as db:
        yield db

async def create_tables():                # python main.py --create-db
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
```

- `expire_on_commit=False` mantém os objetos utilizáveis depois do `commit`. Sem isso, ler `new_client.client_id` depois de gravar exigiria uma nova consulta, o que em modo assíncrono gera erro.
- `get_db` abre uma sessão por requisição. Tarefas em segundo plano abrem a própria sessão com `AsyncSessionLocal()`, porque a da requisição já foi fechada.
- `selectinload(...)` carrega relacionamentos antecipadamente. Em SQLAlchemy assíncrono, acessar um relacionamento não carregado (*lazy load*) gera erro.

### Dados de exemplo

`pop_db.sql` cria 4 fornecedores fictícios (eletrônicos, bijuterias e livros) com cerca de 200 produtos e tags variadas:

```bash
sqlite3 test.db < pop_db.sql
```

```sql
INSERT INTO supplier (sup_id, sup_name, sup_category, sup_number, sup_email, sup_tags)
VALUES (1, 'Distribuidora de Eletrônicos', 'Eletrônicos', '+5511999999991',
        'contato@eletronicos.example', '["armazenamento", "memoria", "perifericos", "monitores"]');

INSERT INTO product (prod_id, prod_name, prod_price, sup_id, prod_tag) VALUES
(1, 'SSD M.2 NVMe 256GB Gen3', 189.90, 1, 'armazenamento'),
(2, 'SSD M.2 NVMe 512GB Gen3', 289.90, 1, 'armazenamento'),
(12, 'Memória RAM DDR4 8GB 3200MHz Notebook', 150.00, 1, 'memoria');
```

Os dados de exemplo são o que define a qualidade da demonstração. Produtos com tags coerentes e variadas mostram o pipeline de recomendação funcionando. Tags genéricas ou inconsistentes fazem o bot parecer ruim, mesmo com prompts bons.

## 4. Utilização

O painel fica em `/dashboard` e é renderizado no servidor (Jinja2), sem JavaScript de framework.

| Seção | Mostra | Ações |
|---|---|---|
| Fornecedores | Um card por fornecedor com categoria, tags e tabela de produtos | Novo fornecedor, nova tag, novo produto, editar produto |
| Filtro por tag | Campo de busca que esconde fornecedores e produtos sem a tag digitada | |
| Clientes e Conversas | Nome, número e o resumo (`client_content`) de cada cliente | Somente leitura |
| Registro de Compras | Compras mais recentes primeiro, com cliente, produto, fornecedor e data | Somente leitura |
| Métricas de IA | Total de chamadas e de tokens, e uma tabela por agente com chamadas e médias | |

### Rotas

| Método | Rota | Efeito |
|---|---|---|
| `GET` | `/dashboard/` | Painel completo |
| `POST` | `/dashboard/supplier/add` | Cria fornecedor (nome e categoria) |
| `POST` | `/dashboard/supplier/{id}/tag` | Adiciona tag ao fornecedor |
| `POST` | `/dashboard/supplier/{id}/product/add` | Cria produto |
| `POST` | `/dashboard/product/{id}/edit` | Edita nome, preço e tag |

Toda ação de escrita termina com `RedirectResponse(url="/dashboard", status_code=303)`. O `303` faz o navegador recarregar o painel com `GET`, e um F5 não reenvia o formulário (padrão *Post/Redirect/Get*).

Editar tags e produtos pelo painel **muda o comportamento do bot na hora**: a próxima busca já usa os dados novos, sem reiniciar nada.

### Painel de consumo de IA

Cada agente grava uma linha em `agent_metrics.log`:

```text
AGENT: recommend_products     | In: 7382 | Out:  608 | Total:  7990
AGENT: summary_messages       | In:  352 | Out:  246 | Total:   598
AGENT: confirm_purchase       | In:  725 | Out:    6 | Total:   731
```

```python
def log_agent_usage(agent_name: str, prompt_tokens: int, completion_tokens: int):
    logger.info(f"{agent_name.ljust(22)} | In: {str(prompt_tokens).rjust(4)} | "
                f"Out: {str(completion_tokens).rjust(4)} | Total: {str(prompt_tokens + completion_tokens).rjust(5)}")
```

O logger tem dois destinos: o terminal (com cor) e o arquivo. O painel lê o arquivo a cada acesso, separa as colunas pelo `|` e agrega por agente. É simples e suficiente para uma prova de conceito. Com volume real, grave as métricas em uma tabela, com data, cliente e custo estimado.

## 5. Exemplos

### Consultar com relacionamentos

```python
stmt = (
    select(Purchase)
    .options(
        selectinload(Purchase.client),
        selectinload(Purchase.product).selectinload(Product.supplier),
    )
    .order_by(Purchase.occurred_datetime.desc())
)
compras = (await db.execute(stmt)).scalars().all()
```

### Trocar SQLite por PostgreSQL

Leia a URL do ambiente, em vez de deixá-la fixa no código:

```python
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./test.db")
# PostgreSQL: postgresql+asyncpg://usuario:senha@localhost/pi_importadora
```

Para PostgreSQL, instale `asyncpg`. A coluna `JSON` de `sup_tags` funciona nos dois bancos.

## 6. Problemas comuns

1. **Erro ao criar fornecedor pelo painel.** A rota só envia nome e categoria, mas `sup_number` e `sup_email` são obrigatórios no modelo (`Mapped[str]` sem `Optional` vira `NOT NULL`). Adicione os campos ao formulário ou torne-os opcionais.
2. **Erro ao criar produto pelo painel.** A rota usa `Product(..., supplier_id=sup_id)`, mas a coluna se chama `sup_id`. O SQLAlchemy recusa o argumento desconhecido.
3. **Mudança no modelo não aparece no banco.** `create_all` só cria tabelas que não existem e não altera as existentes. Em desenvolvimento, apague `test.db` e recrie. Em projetos que vão continuar, use migrações com Alembic.
4. **`MissingGreenlet` ou erro de I/O ao acessar um relacionamento.** O relacionamento não foi carregado com `selectinload`. Em SQLAlchemy assíncrono, todo relacionamento usado precisa ser carregado na consulta.
5. **Painel aberto para qualquer pessoa.** Não há autenticação. Ele mostra telefones e o resumo das conversas dos clientes, que são dados pessoais (LGPD). Proteja com login antes de expor o servidor.
6. **Tabela de métricas vazia.** O arquivo `agent_metrics.log` é criado na pasta em que o servidor foi iniciado. Rode o servidor e o painel a partir da raiz do projeto.

## 7. Referências

- [SQLAlchemy: herança de tabelas unidas](https://docs.sqlalchemy.org/en/20/orm/inheritance.html#joined-table-inheritance)
- [SQLAlchemy: asyncio](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
- [FastAPI: Templates](https://fastapi.tiangolo.com/advanced/templates/)
- [Alembic](https://alembic.sqlalchemy.org/)
- [Arquitetura de um assistente: dois bancos](../../aprofundamento/ia/arquitetura-de-assistentes.md#dois-bancos-dois-tipos-de-pergunta)

---
*Documentação mantida pela Diretoria de Projetos/TI.*

--estrutura do banco

create table usuario (
  id     serial primary key,
  nome   text not null,
  email  text not null unique,
  senha  text not null,
  tipo   text not null check (tipo in ('consumidor', 'gerador')),
  cidade text
);

create table perfil (
  usuario_id        integer primary key references usuario(id),
  telefone          text,
  endereco          text,
  descricao         text,
  energia_gerada    numeric default 0,
  energia_consumida numeric default 0
);

create table painel_vendedor (
  gerador_id           integer primary key references usuario(id),
  excedente_disponivel numeric default 0,
  preco_kwh            numeric default 0
);

create table plano (
  id             serial primary key,
  gerador_id     integer not null references usuario(id),
  nome           text not null,
  capacidade_kwh numeric not null,
  preco_plano    numeric not null
);

create table anuncio (
  id              serial primary key,
  gerador_id      integer not null references usuario(id),
  ativo           boolean default true,
  plano_id        integer references plano(id),
  titulo          text not null default '',
  descricao       text,
  data_publicacao date default current_date
);

create table solicitacao (
  id            serial primary key,
  consumidor_id integer not null references usuario(id),
  anuncio_id    integer not null references anuncio(id),
  qtd_kwh       numeric not null,
  status        text default 'pendente' check (status in ('pendente', 'aceita', 'recusada'))
);

create table contrato (
  id             serial primary key,
  solicitacao_id integer not null references solicitacao(id),
  data_inicio    date default current_date,
  status         text default 'ativo',
  consumidor_id  integer references usuario(id),
  gerador_id     integer references usuario(id),
  data_final     date,
  validade       integer default 12
);

create table consumo (
  id          serial primary key,
  contrato_id integer not null references contrato(id),
  mes         date not null,
  kwh         numeric not null,
  gasto_total numeric default 0
);

create table oferta (
  id              serial primary key,
  gerador_id      integer not null references usuario(id),
  consumidor_id   integer not null references usuario(id),
  valor           numeric not null,
  mensagem        text,
  data_publicacao date default current_date
);

create table painel (
  id         serial primary key,
  gerador_id integer not null references usuario(id),
  capacidade numeric not null,
  status     text default 'disponivel' check (status in ('disponivel', 'alugado'))
);

-- RLS ligado e sem políticas: só a chave secreta (service_role), usada no
-- servidor pelo .env, consegue ler e gravar. A chave pública não acessa nada.
alter table usuario         enable row level security;
alter table perfil          enable row level security;
alter table painel_vendedor enable row level security;
alter table plano           enable row level security;
alter table anuncio         enable row level security;
alter table solicitacao     enable row level security;
alter table contrato        enable row level security;
alter table consumo         enable row level security;
alter table oferta          enable row level security;
alter table painel          enable row level security;
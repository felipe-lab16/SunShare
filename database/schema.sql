--estrutura do banco
create table if not exists usuario (
  id     bigint generated always as identity primary key,
  nome   text not null,
  email  text not null unique,
  senha  text not null,
  tipo   text not null check (tipo in ('consumidor', 'gerador')),
  cidade text
);

create table if not exists perfil (
  usuario_id        bigint primary key references usuario(id) on delete cascade,
  telefone          text,
  endereco          text,
  descricao         text,
  energia_gerada    numeric default 0,
  energia_consumida numeric default 0
);

create table if not exists painel_vendedor (
  gerador_id           bigint primary key references usuario(id) on delete cascade,
  excedente_disponivel numeric not null default 0 check (excedente_disponivel >= 0),
  preco_kwh            numeric not null default 0 check (preco_kwh >= 0)
);

create table if not exists plano (
  id             bigint generated always as identity primary key,
  gerador_id     bigint not null references usuario(id) on delete cascade,
  nome           text not null,
  capacidade_kwh numeric not null check (capacidade_kwh > 0),
  preco_plano    numeric not null check (preco_plano > 0)
);

create table if not exists anuncio (
  id              bigint generated always as identity primary key,
  gerador_id      bigint not null references usuario(id) on delete cascade,
  plano_id        bigint not null references plano(id),
  titulo          text not null,
  descricao       text,
  data_publicacao timestamptz not null default now(),
  ativo           boolean not null default true
);

create table if not exists solicitacao (
  id            bigint generated always as identity primary key,
  consumidor_id bigint not null references usuario(id) on delete cascade,
  anuncio_id    bigint not null references anuncio(id) on delete cascade,
  qtd_kwh       numeric not null check (qtd_kwh > 0),
  status        text not null default 'pendente' check (status in ('pendente', 'aceita', 'recusada'))
);

create table if not exists contrato (
  id             bigint generated always as identity primary key,
  solicitacao_id bigint references solicitacao(id),
  consumidor_id  bigint not null references usuario(id) on delete cascade,
  gerador_id     bigint not null references usuario(id) on delete cascade,
  data_inicio    date not null,
  data_final     date not null,
  validade       integer not null default 12,
  status         text not null default 'ativo' check (status in ('ativo', 'cancelado'))
);

create table if not exists consumo (
  id          bigint generated always as identity primary key,
  contrato_id bigint not null references contrato(id) on delete cascade,
  mes         date not null,
  kwh         numeric not null check (kwh > 0),
  gasto_total numeric default 0
);

create table if not exists oferta (
  id              bigint generated always as identity primary key,
  gerador_id      bigint not null references usuario(id) on delete cascade,
  consumidor_id   bigint not null references usuario(id) on delete cascade,
  valor           numeric not null check (valor > 0),
  mensagem        text,
  data_publicacao timestamptz not null default now()
);

create table if not exists painel (
  id         bigint generated always as identity primary key,
  gerador_id bigint not null references usuario(id) on delete cascade,
  capacidade numeric not null check (capacidade > 0),
  status     text not null default 'disponivel' check (status in ('disponivel', 'alugado'))
);
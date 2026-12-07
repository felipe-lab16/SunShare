--dados de teste
--senha das contas: 123456
insert into usuario (nome, email, senha, tipo, cidade) values
  ('Felipe Carvalho',    'gerador@teste.com',    '$2a$10$RS.8lOvcRK06DswrzkidleC1azAR.cAflnpGEKNpgndAO/M.UH6Li', 'gerador',    'Manaus'),
  ('Gabriela Sales', 'consumidor@teste.com', '$2a$10$RS.8lOvcRK06DswrzkidleC1azAR.cAflnpGEKNpgndAO/M.UH6Li', 'consumidor', 'Manaus');

insert into painel_vendedor (gerador_id, excedente_disponivel, preco_kwh)
select id, 500, 0.80 from usuario where email = 'gerador@teste.com';

insert into plano (gerador_id, nome, capacidade_kwh, preco_plano)
select id, 'Plano Básico', 100, 80 from usuario where email = 'gerador@teste.com';

insert into anuncio (gerador_id, plano_id, titulo, descricao)
select u.id, p.id, 'Energia solar no Adrianópolis', E'Excedente mensal disponível.\n\nBairro: Adrianópolis'
from usuario u join plano p on p.gerador_id = u.id
where u.email = 'gerador@teste.com';
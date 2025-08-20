-- Troque o UUID abaixo pela sua empresa
with cfg as (select 'SEU-EMPRESA-UUID'::uuid as empresa_id)
insert into public.contatos (empresa_id, nome)
select empresa_id, v.nome from cfg cross join (values ('Contato A'),('Contato B')) v(nome) on conflict do nothing;
insert into public.campanhas (empresa_id, titulo, descricao)
select empresa_id, 'Campanha 1','Exemplo' from cfg on conflict do nothing;
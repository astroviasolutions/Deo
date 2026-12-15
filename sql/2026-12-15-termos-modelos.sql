-- Termos com modelos (contrato, ciência, consentimento, uso de imagem)
-- Aplicado no Supabase (projeto Deo) em 2026-12-15. Compatível com o app antigo (parâmetros novos têm padrão).
begin;

create table consent_forms_backup_20261215 as select * from consent_forms;
alter table consent_forms_backup_20261215 enable row level security;

alter table consent_forms add column if not exists template_key text;
alter table consent_forms add column if not exists answers jsonb;

-- Hash inclui as respostas; concat_ws ignora NULL, então o hash dos termos antigos não muda.
create or replace function public._consent_hash(f consent_forms) returns text language sql immutable as $function$
  select encode(sha256(convert_to(concat_ws('|', f.id, f.body, f.signer_name, f.cpf, f.procedure, f.signed_at::text, f.signature, f.answers::text), 'UTF8')), 'hex')
$function$;

drop function public.consent_create(text, text, text, integer, text, text, integer);
drop function public.consent_public_sign(text, text, text, text);
drop function public.consent_sign_staff(text, text, text, text, text);

create or replace function public.consent_create(p_client_id text, p_procedure text, p_body text, p_version integer, p_cpf text, p_barber_id text, p_validity_days integer default 7, p_template text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare c clients; f consent_forms; b barbers;
  tk text := encode(sha256(convert_to(gen_random_uuid()::text || clock_timestamp()::text, 'UTF8')), 'hex');
begin
  if not is_staff() then raise exception 'Sem permissão'; end if;
  select * into c from clients where id = p_client_id;
  if not found then raise exception 'Cliente não encontrada'; end if;
  if length(trim(coalesce(p_procedure, ''))) < 2 then raise exception 'Informe o procedimento'; end if;
  if length(coalesce(p_body, '')) < 20 then raise exception 'Texto do termo vazio'; end if;
  if p_template is not null and p_template not in ('contrato', 'ciencia', 'consentimento', 'imagem') then raise exception 'Modelo inválido'; end if;
  if coalesce(p_cpf, '') <> '' and not _cpf_ok(p_cpf) then raise exception 'CPF inválido'; end if;
  select * into b from barbers where id = coalesce(nullif(p_barber_id, ''), my_barber_id());
  insert into consent_forms(client_id, client_name, cpf, procedure, template_version, body, token, expires_at, barber_id, professional_name, created_by, template_key)
  values (c.id, c.name, nullif(regexp_replace(coalesce(p_cpf, ''), '\D', '', 'g'), ''), trim(p_procedure), coalesce(p_version, 1), p_body, tk,
    now() + make_interval(days => greatest(1, least(coalesce(p_validity_days, 7), 60))), b.id, b.name,
    coalesce((select name from staff where user_id = auth.uid() limit 1), b.name, 'Equipe'), p_template)
  returning * into f;
  return to_jsonb(f);
end $function$;

create or replace function public.consent_public_get(p_token text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare f consent_forms;
begin
  select * into f from consent_forms where token = p_token and coalesce(p_token, '') <> '';
  if not found then return null; end if;
  return jsonb_build_object('state', case when f.status = 'assinado' then 'assinado' when f.status = 'cancelado' then 'cancelado' when f.expires_at < now() then 'expirado' else 'ok' end,
    'procedure', f.procedure, 'body', f.body, 'client_name', f.client_name, 'cpf', f.cpf, 'professional_name', f.professional_name, 'signed_at', f.signed_at,
    'template_key', f.template_key);
end $function$;

create or replace function public.consent_public_sign(p_token text, p_name text, p_cpf text, p_signature text, p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare f consent_forms; h jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
begin
  select * into f from consent_forms where token = p_token and coalesce(p_token, '') <> '' for update;
  if not found then raise exception 'Link inválido'; end if;
  if f.status = 'assinado' then raise exception 'Esse termo já foi assinado'; end if;
  if f.status = 'cancelado' then raise exception 'Esse termo foi cancelado pela clínica'; end if;
  if f.expires_at < now() then raise exception 'Esse link expirou. Peça um novo para a clínica'; end if;
  if length(trim(coalesce(p_name, ''))) < 5 then raise exception 'Informe seu nome completo'; end if;
  if not _cpf_ok(p_cpf) then raise exception 'CPF inválido'; end if;
  if length(coalesce(p_signature, '')) < 200 or length(p_signature) > 400000 then raise exception 'Faça sua assinatura no quadro'; end if;
  if p_answers is not null and (jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 20000) then raise exception 'Respostas inválidas'; end if;
  if f.template_key in ('contrato', 'imagem') and coalesce(p_answers->>'imagem', '') not in ('Autorizo', 'Não autorizo') then raise exception 'Marque se autoriza ou não o uso de imagem'; end if;
  update consent_forms set status = 'assinado', signer_name = trim(p_name), cpf = regexp_replace(p_cpf, '\D', '', 'g'), signature = p_signature, signed_at = now(), signed_via = 'link',
    signed_ip = split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), signed_ua = left(coalesce(h->>'user-agent', ''), 300),
    answers = case when f.template_key is not null then p_answers end
  where id = f.id returning * into f;
  update consent_forms set hash = _consent_hash(f) where id = f.id returning * into f;
  return jsonb_build_object('state', 'assinado', 'signed_at', f.signed_at);
end $function$;

create or replace function public.consent_sign_staff(p_id text, p_name text, p_cpf text, p_signature text, p_prof_signature text default null, p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare f consent_forms; h jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
begin
  if not is_staff() then raise exception 'Sem permissão'; end if;
  select * into f from consent_forms where id = p_id for update;
  if not found then raise exception 'Termo não encontrado'; end if;
  if f.status <> 'pendente' then raise exception 'Esse termo já foi assinado ou cancelado'; end if;
  if not (is_desk() or f.barber_id = my_barber_id()) then raise exception 'Sem permissão'; end if;
  if length(trim(coalesce(p_name, ''))) < 5 then raise exception 'Informe o nome completo'; end if;
  if not _cpf_ok(p_cpf) then raise exception 'CPF inválido'; end if;
  if length(coalesce(p_signature, '')) < 200 or length(p_signature) > 400000 then raise exception 'Assinatura ausente'; end if;
  if p_answers is not null and (jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 20000) then raise exception 'Respostas inválidas'; end if;
  if f.template_key in ('contrato', 'imagem') and coalesce(p_answers->>'imagem', '') not in ('Autorizo', 'Não autorizo') then raise exception 'Marque se autoriza ou não o uso de imagem'; end if;
  update consent_forms set status = 'assinado', signer_name = trim(p_name), cpf = regexp_replace(p_cpf, '\D', '', 'g'), signature = p_signature,
    professional_signature = case when length(coalesce(p_prof_signature, '')) between 200 and 400000 then p_prof_signature end,
    signed_at = now(), signed_via = 'clinica', signed_ip = split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), signed_ua = left(coalesce(h->>'user-agent', ''), 300),
    answers = case when f.template_key is not null then p_answers end
  where id = p_id returning * into f;
  update consent_forms set hash = _consent_hash(f) where id = p_id returning * into f;
  return to_jsonb(f);
end $function$;

grant execute on function public.consent_public_get(text) to anon, authenticated;
grant execute on function public.consent_public_sign(text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.consent_create(text, text, text, integer, text, text, integer, text) to authenticated;
grant execute on function public.consent_sign_staff(text, text, text, text, text, jsonb) to authenticated;

commit;

-- 2026-11-30 · Correção: finalizar atendimento passa a abater a sessão do pacote
-- Problema: create_sale gravava a venda com itens "packageId" (sessão de pacote) mas nunca
-- somava +1 em packages.items[].used. delete_sale/edit_sale já usavam pkg_apply(items, ±1).
-- Aplicado no SQL Editor do projeto xvpgbzjcjqpuwxunsnsx em 30/11/2026.
-- Cópia de segurança antes da mudança: tabela public.packages_backup_20261130 (RLS ligado, sem acesso pela API).

CREATE OR REPLACE FUNCTION public.create_sale(p_sale jsonb) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
declare v_id text; it jsonb;
begin
  if not is_staff() then raise exception 'Sem permissão'; end if;
  if not is_admin() and (p_sale->>'barber_id') is distinct from my_barber_id() then raise exception 'Você só pode lançar vendas suas'; end if;
  if not is_admin() and not coalesce((select (privacy->'billingAllowed') ? my_barber_id() from settings where id = 'main'), false) then raise exception 'Cobrança liberada só para a gestão'; end if;
  if nullif(p_sale->>'appointment_id','') is not null then
    perform pg_advisory_xact_lock(hashtext('sale' || (p_sale->>'appointment_id')));
    if exists(select 1 from sales where appointment_id = p_sale->>'appointment_id') then raise exception 'Esse atendimento já foi cobrado. Veja em Caixa → Vendas.'; end if;
  end if;
  insert into sales(date, time, barber_id, client_id, client_name, appointment_id, items, subtotal, discount, total, payment, commission_total, benefit, loyalty_redeemed)
  values (coalesce((p_sale->>'date')::date, current_date), coalesce((p_sale->>'time')::time, localtime), p_sale->>'barber_id', nullif(p_sale->>'client_id',''), coalesce(p_sale->>'client_name','Cliente avulso'), nullif(p_sale->>'appointment_id',''), coalesce(p_sale->'items','[]'), (p_sale->>'subtotal')::numeric, coalesce((p_sale->>'discount')::numeric,0), (p_sale->>'total')::numeric, coalesce(p_sale->>'payment','pix'), coalesce((p_sale->>'commission_total')::numeric,0), nullif(p_sale->'benefit', 'null'::jsonb), coalesce((p_sale->>'loyalty_redeemed')::boolean, false))
  returning id into v_id;
  for it in select * from jsonb_array_elements(coalesce(p_sale->'items','[]')) loop
    if it->>'type' = 'product' then update products set stock = greatest(0, stock - (it->>'qty')::int) where id = it->>'refId'; end if;
  end loop;
  perform pkg_apply(p_sale->'items', 1);   -- << linha que faltava
  if nullif(p_sale->>'appointment_id','') is not null then
    update appointments set status = 'concluido', sale_id = v_id, total = (p_sale->>'total')::numeric where id = p_sale->>'appointment_id';
  end if;
  return v_id;
end $function$;

-- Saldos acertados no mesmo dia (sessões usadas), confirmados pela clínica:
-- Erik: Limpeza 3/3 (resta 0), Led 7/8 (resta 1) · Carla: 5/5 e 5/5 · Fabiane: 5/5 · Mônica (pacote antigo): 5/5 · Nina: 8/10
-- Finalizações que não tinham sido abatidas: Adriana 1/10 e 1/10 · Ana Maria 1x Botox 1/1 · Ivone 1/2 · Matheus 1/1 · Priscyla 1/5
-- Para desfazer: restaurar items a partir de packages_backup_20261130.

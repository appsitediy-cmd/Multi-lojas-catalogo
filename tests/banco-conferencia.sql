select 'familia_pai_diferente_do_granel' as checagem, count(*) as qtd from products k join products p on p.id=k.parent_product_id where coalesce(k.conversion_factor,0)>0 and k.stock_qty is not null and p.stock_qty is distinct from floor(round(k.stock_qty/k.conversion_factor,6))
union all select 'estoque_negativo', count(*) from products where stock_qty < 0
union all select 'unidade_com_estoque_quebrado', count(*) from products where stock_qty is not null and stock_qty <> round(stock_qty) and unit_type not in ('KG','G','L','ML','M')
union all select 'granel_com_unidade_de_pacote', count(*) from products where parent_product_id is not null and unit_type in ('PCT','SC','CX','FD','DP')
union all select 'duplicados_criados_nas_ultimas_24h', count(*) from products n where n.created_at > now() - interval '24 hours' and coalesce(n.barcode,'')<>'' and exists (select 1 from products o where o.store_id=n.store_id and o.barcode=n.barcode and o.id<>n.id and o.created_at < n.created_at)
union all select 'filho_sem_pai_existente', count(*) from products k where k.parent_product_id is not null and not exists (select 1 from products p where p.id=k.parent_product_id and p.store_id=k.store_id);

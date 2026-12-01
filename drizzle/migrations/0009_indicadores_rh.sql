CREATE TABLE public.indicadores_mensais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  mes text NOT NULL CHECK (mes ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  dados jsonb NOT NULL DEFAULT '{}'::jsonb,
  criado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cliente_id, mes)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.indicadores_mensais TO authenticated;
GRANT ALL ON public.indicadores_mensais TO service_role;
ALTER TABLE public.indicadores_mensais ENABLE ROW LEVEL SECURITY;
CREATE POLICY "office indicadores_mensais" ON public.indicadores_mensais FOR ALL TO authenticated USING (public.is_office_member()) WITH CHECK (public.is_office_member());

CREATE TABLE public.indicadores_metas (
  cliente_id uuid PRIMARY KEY REFERENCES public.clientes(id) ON DELETE CASCADE,
  metas jsonb NOT NULL DEFAULT '{}'::jsonb,
  atualizado_em timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.indicadores_metas TO authenticated;
GRANT ALL ON public.indicadores_metas TO service_role;
ALTER TABLE public.indicadores_metas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "office indicadores_metas" ON public.indicadores_metas FOR ALL TO authenticated USING (public.is_office_member()) WITH CHECK (public.is_office_member());
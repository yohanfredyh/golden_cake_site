-- Suivi du paiement saisi par l'équipe Golden Cake (aucun paiement en ligne n'est encore connecté).
alter table public.orders
  add column payment_status text not null default 'a-recevoir'
    check (payment_status in ('a-recevoir', 'acompte', 'recu', 'rembourse')),
  add column payment_reference text
    check (payment_reference is null or char_length(payment_reference) <= 120),
  add column paid_at timestamptz;

comment on column public.orders.payment_status is
  'Saisi manuellement dans l''administration : a-recevoir, acompte, recu, rembourse.';
comment on column public.orders.payment_reference is
  'Référence de transaction Wave / Orange Money communiquée par le client (facultatif).';

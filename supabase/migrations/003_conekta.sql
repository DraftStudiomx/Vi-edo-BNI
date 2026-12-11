-- Payments move from Stripe to Conekta (card, cash in stores, SPEI) plus direct bank transfer.
alter table orders rename column stripe_session_id to checkout_id;          -- Conekta order id (ord_…)
alter table orders rename column stripe_payment_intent to payment_reference; -- charge id, transfer note or manual reason

\set ON_ERROR_STOP off
\pset tuples_only on
\echo === setup order (service role)
set role service_role;
insert into orders(order_ref,access_token_hash,subtotal_paise,total_paise,payment_mode,customer_name,customer_email,customer_phone,address_line1,city,state,pincode,razorpay_order_id)
 values('KS-AAAAAAAAAAAA','h',149900,149900,'test','A','a@b.co','9876543210','12 MG Rd','Pune','MH','411001','order_X');
\echo --- 1. wrong amount must NOT mark paid (expect 0 rows)
select count(*) from mark_order_paid('order_X','pay_1',100,'INR',true);
\echo --- 2. wrong currency must NOT mark paid (expect 0)
select count(*) from mark_order_paid('order_X','pay_1',149900,'USD',true);
\echo --- 3. first correct call transitions (expect 1)
select count(*) from mark_order_paid('order_X','pay_1',149900,'INR',true);
\echo --- 4. duplicate call is a no-op (expect 0)  [this is what prevents duplicate emails]
select count(*) from mark_order_paid('order_X','pay_1',149900,'INR',true);
\echo --- 5. status now paid with paid_at set (expect paid|t)
select status, paid_at is not null from orders where order_ref='KS-AAAAAAAAAAAA';
\echo --- 6. unknown razorpay order (expect 0)
select count(*) from mark_order_paid('order_NOPE','pay_2',149900,'INR',true);
\echo === constraints
\echo --- 7. total != subtotal+shipping rejected (expect ERROR)
insert into orders(order_ref,access_token_hash,subtotal_paise,total_paise,payment_mode,customer_name,customer_email,customer_phone,address_line1,city,state,pincode) values('KS-BBBBBBBBBBBB','h',100,999,'test','A','a@b.co','1','x','x','x','1');
\echo --- 8. duplicate order_ref rejected (expect ERROR)
insert into orders(order_ref,access_token_hash,subtotal_paise,total_paise,payment_mode,customer_name,customer_email,customer_phone,address_line1,city,state,pincode) values('KS-AAAAAAAAAAAA','h',100,100,'test','A','a@b.co','1','x','x','x','1');
\echo --- 9. duplicate webhook event id rejected (expect 2nd ERROR)
insert into payment_events(razorpay_event_id,event_type) values('evt_1','payment.captured');
insert into payment_events(razorpay_event_id,event_type) values('evt_1','payment.captured');
\echo --- 10. same payment id cannot be attached to two orders (expect ERROR)
insert into orders(order_ref,access_token_hash,subtotal_paise,total_paise,payment_mode,customer_name,customer_email,customer_phone,address_line1,city,state,pincode,razorpay_payment_id) values('KS-CCCCCCCCCCCC','h',100,100,'test','A','a@b.co','1','x','x','x','1','pay_1');
\echo --- 11. line_paise must equal unit*qty (expect ERROR)
insert into order_items(order_id,product_slug,product_name,unit_paise,quantity,line_paise) select id,'s','n',100,2,999 from orders limit 1;
reset role;
\echo === public API exposure (what anyone with the anon key could do)
set role anon;
\echo --- 12. anon read orders (expect permission denied)
select * from orders;
\echo --- 13. anon insert orders (expect permission denied)
insert into orders(order_ref,access_token_hash,subtotal_paise,total_paise,payment_mode,customer_name,customer_email,customer_phone,address_line1,city,state,pincode) values('KS-HACKHACKHACK','h',1,1,'test','A','a@b.co','1','x','x','x','1');
\echo --- 14. anon calling mark_order_paid directly (expect permission denied)
select * from mark_order_paid('order_X','p',149900,'INR',true);
reset role;
set role authenticated;
\echo --- 15. logged-in (authenticated) read orders (expect permission denied)
select * from orders;
\echo --- 16. authenticated read newsletter / contact (expect permission denied)
select * from contact_messages;
reset role;
\echo === RLS flags
select relname, relrowsecurity from pg_class where relname in ('orders','order_items','payment_events','contact_messages','newsletter_subscribers') order by 1;

-- Remove the made-up ratings that came over from Base44. Real reviews will fill these later.
update public.books set rating = null, review_count = 0;

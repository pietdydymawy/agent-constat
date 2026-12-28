-- Retour arrière de SQL-38 : retire la permission « redaction_rgp_env » et ses attributions.
begin;
delete from public.user_permissions where permission = 'redaction_rgp_env';
delete from public.permissions_catalogue where code = 'redaction_rgp_env';
commit;

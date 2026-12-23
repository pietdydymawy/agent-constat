# Rôles et permissions

> Version 1 (11/12/2026). La partie « existant » est déduite du code front-end (admin.zip). Les politiques RLS réelles **ne sont pas connues**.

## 1. Existant

- `profiles.role` ∈ {admin, chef, agent, pool, proprete}, un seul rôle par utilisateur ; `profiles.actif` (booléen) ; `profiles.org_id`.
- Activation, changement de rôle, désactivation et suppression : `update`/`delete` directs sur `profiles` depuis admin.html.
- admin.html est accessible aux rôles admin **et chef** (contrôle JS).

## 2. Cible : permission complémentaire `constatateur_developpeur`

```sql
-- PROPOSITION, non appliquée. À adapter au schéma réel avant toute exécution.
create table public.user_permissions (
  user_id uuid not null references auth.users(id) on delete cascade,
  permission text not null check (permission in ('constatateur_developpeur','gestion_autorisations')),
  granted_by uuid not null references auth.users(id),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id),
  primary key (user_id, permission, granted_at)
);
create table public.permission_audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor uuid not null,
  target uuid not null,
  permission text not null,
  action text not null check (action in ('grant','revoke'))
);
alter table public.user_permissions enable row level security;
alter table public.permission_audit_log enable row level security;
-- Aucune politique INSERT/UPDATE/DELETE : les écritures passent uniquement par les RPC ci-dessous.

create function public.has_permission(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from user_permissions up join profiles pr on pr.id = up.user_id
    where up.user_id = auth.uid() and up.permission = p
      and up.revoked_at is null and pr.actif
  );
$$;
-- grant_permission(target uuid, p text) / revoke_permission(target uuid, p text) :
-- SECURITY DEFINER, vérifient has_permission('gestion_autorisations'),
-- refusent target = auth.uid(), écrivent dans permission_audit_log.
```

Propriétés recherchées :
- **Révocation immédiate**, y compris pour les sessions ouvertes : la RLS appelle `has_permission()` à chaque requête, au lieu de lire une revendication figée dans le JWT.
- **Pas d'auto-attribution** : aucune politique d'écriture directe, et les RPC refusent `target = auth.uid()`.
- `gestion_autorisations` ne donne **aucun** accès aux tables `constat_*` : leurs politiques ne testent que `constatateur_developpeur`, plus la propriété du constat.
- Le rôle n'accorde **aucun privilège** technique sur Supabase ou GitHub. C'est une simple ligne fonctionnelle.

## 3. Attribution initiale

Migration de données distincte, qui cible les UUID des comptes « pietdydy » et « thunder0410 » après vérification dans `profiles` (question Q-A4). Aucun nom d'utilisateur ne figure dans le code front-end.
Qui reçoit `gestion_autorisations` au départ ? Proposition : les comptes `admin` existants, à valider.

## 4. Interface d'administration

Nouvel onglet « Autorisations » dans admin.html :
- liste des utilisateurs avec leurs permissions ;
- boutons Attribuer et Retirer (via les RPC) ;
- filtre « bénéficiaires actuels » ;
- journal des modifications.

## 5. Matrice de tests (extrait du §10.3 du brief)

| Cas | Attendu |
|---|---|
| Non authentifié → redaction.html | redirection ; requêtes `constat_*` refusées (RLS) |
| Agent sans permission → URL directe ou appel API | bouton absent ; requêtes refusées |
| Constatateur développeur | accès à ses constats |
| Admin sans permission de rédaction | gère les autorisations, **ne lit aucun constat** |
| Révocation pendant une session ouverte | requête suivante refusée |
| Un utilisateur tente de s'attribuer la permission (RPC, `insert` direct) | refusé |

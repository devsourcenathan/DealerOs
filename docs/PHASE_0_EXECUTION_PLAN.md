# DealerOS ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Plan d'exÃƒÆ’Ã‚Â©cution Phase 0 : Foundation

> **Source de vÃƒÆ’Ã‚Â©ritÃƒÆ’Ã‚Â© fonctionnelle :** `docs/Roadmap.md`.
>
> **Objectif Phase 0 :** livrer une plateforme Laravel/React vide, sÃƒÆ’Ã‚Â»re et observable, sur laquelle les phases commerce pourront ÃƒÆ’Ã‚Âªtre construites sans reprendre les fondations.

| ÃƒÆ’Ã¢â‚¬Â°lÃƒÆ’Ã‚Â©ment | Valeur |
|---|---|
| Statut | En prÃƒÆ’Ã‚Â©paration |
| PÃƒÆ’Ã‚Â©rimÃƒÆ’Ã‚Â¨tre | Authentification, utilisateurs, rÃƒÆ’Ã‚Â´les, permissions, paramÃƒÆ’Ã‚Â¨tres d'entreprise, devises, taxes, mÃƒÆ’Ã‚Â©dias, notifications, audit et API |
| Hors pÃƒÆ’Ã‚Â©rimÃƒÆ’Ã‚Â¨tre | Catalogue, fournisseurs, prix, clients, commandes, IA, boutique publique, paiements et abonnements |
| RÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence qualitÃƒÆ’Ã‚Â© | `docs/engineering/CODE_QUALITY_STANDARDS.md` |

---

## 1. RÃƒÆ’Ã‚Â©sultat attendu

ÃƒÆ’Ã¢â€šÂ¬ la fin de cette phase, un administrateur peut crÃƒÆ’Ã‚Â©er son compte, se connecter, configurer son entreprise, inviter ou gÃƒÆ’Ã‚Â©rer des utilisateurs, attribuer des rÃƒÆ’Ã‚Â´les, paramÃƒÆ’Ã‚Â©trer devises et taxes, importer un fichier mÃƒÆ’Ã‚Â©dia, consulter les notifications et l'historique d'activitÃƒÆ’Ã‚Â©. L'API versionnÃƒÆ’Ã‚Â©e, les contrÃƒÆ’Ã‚Â´les de sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â©, les jobs et l'observabilitÃƒÆ’Ã‚Â© sont dÃƒÆ’Ã‚Â©jÃƒÆ’Ã‚Â  opÃƒÆ’Ã‚Â©rationnels.

Le rÃƒÆ’Ã‚Â©sultat est volontairement une **plateforme vide mais solide** : aucun ÃƒÆ’Ã‚Â©cran de catalogue ou de commande ne doit ÃƒÆ’Ã‚Âªtre ajoutÃƒÆ’Ã‚Â© avant la phase 1.

---

## 2. Ordre d'exÃƒÆ’Ã‚Â©cution

### 2.1 Socle applicatif et environnement

**ÃƒÆ’Ã¢â€šÂ¬ faire**

- [ ] Créer le backend (API Laravel Sanctum) et le frontend séparé (React Vite SPA).
- [ ] DÃƒÆ’Ã‚Â©finir les versions supportÃƒÆ’Ã‚Â©es : PHP, Laravel, Node.js, Composer et `pnpm`.
- [ ] Ajouter Docker Compose pour l'application, PostgreSQL, Redis et MinIO en dÃƒÆ’Ã‚Â©veloppement local.
- [ ] Configurer les environnements (`.env.example`) et la validation des variables au dÃƒÆ’Ã‚Â©marrage.
- [ ] Installer Pint, Larastan/PHPStan, ESLint, Prettier, Pest et Vitest.
- [ ] Ajouter les scripts de dÃƒÆ’Ã‚Â©veloppement, test, analyse statique, formatage et build de production.
- [ ] Mettre en place GitHub Actions pour lancer ces contrÃƒÆ’Ã‚Â´les sur chaque pull request.

**CritÃƒÆ’Ã‚Â¨res de vÃƒÆ’Ã‚Â©rification**

- [ ] `composer test`, l'analyse statique, le lint frontend et le build Vite réussissent dans un clone propre.
- [ ] L'application démarre via Docker Compose avec PostgreSQL et Redis sans configuration manuelle supplémentaire.
- [ ] Aucune clé, mot de passe ou URL de production n'est présent dans Git.

### 2.2 Fondations Techniques Frontend (React SPA)

**À faire**

- [ ] Installer et configurer **Axios** (`src/lib/api.ts`) pour la communication avec l'API (Sanctum).
- [ ] Installer et configurer **TanStack Query** pour la gestion de l'état serveur et du cache.
- [ ] Installer et configurer **TanStack Router** pour la navigation et le routage type-safe.
- [ ] Mettre en place l'internationalisation de base avec **i18next** et **react-i18next**.

**Critères de vérification**

- [ ] L'instance Axios injecte automatiquement les headers et gère les rejets 401.
- [ ] L'arborescence des routes est générée de manière type-safe.
- [ ] L'application supporte le multilinguisme dès la fondation.

### 2.2 IdentitÃƒÆ’Ã‚Â©, utilisateurs et accÃƒÆ’Ã‚Â¨s

**ÃƒÆ’Ã¢â€šÂ¬ faire**

- [ ] Activer l'authentification Laravel Fortify/Starter Kit : inscription, connexion, dÃƒÆ’Ã‚Â©connexion, rÃƒÆ’Ã‚Â©initialisation de mot de passe et vÃƒÆ’Ã‚Â©rification d'e-mail.
- [ ] CrÃƒÆ’Ã‚Â©er le modÃƒÆ’Ã‚Â¨le `organizations` et associer chaque utilisateur ÃƒÆ’Ã‚Â  une organisation active dÃƒÆ’Ã‚Â¨s la phase 0.
- [ ] CrÃƒÆ’Ã‚Â©er la gestion des utilisateurs d'une organisation : liste, invitation, activation, dÃƒÆ’Ã‚Â©sactivation et retrait contrÃƒÆ’Ã‚Â´lÃƒÆ’Ã‚Â©.
- [ ] Ajouter `spatie/laravel-permission` avec les rÃƒÆ’Ã‚Â´les initiaux `owner`, `admin` et `member`.
- [ ] DÃƒÆ’Ã‚Â©finir les permissions atomiques et les policies Laravel ; aucun contrÃƒÆ’Ã‚Â´le d'accÃƒÆ’Ã‚Â¨s ne doit dÃƒÆ’Ã‚Â©pendre uniquement de React.
- [ ] Ajouter une limitation de dÃƒÆ’Ã‚Â©bit sur connexion, rÃƒÆ’Ã‚Â©initialisation et endpoints sensibles.

**CritÃƒÆ’Ã‚Â¨res de vÃƒÆ’Ã‚Â©rification**

- [ ] Un utilisateur non authentifiÃƒÆ’Ã‚Â© ne peut pas accÃƒÆ’Ã‚Â©der aux routes protÃƒÆ’Ã‚Â©gÃƒÆ’Ã‚Â©es.
- [ ] Un `member` ne peut pas modifier les rÃƒÆ’Ã‚Â´les, utilisateurs ou paramÃƒÆ’Ã‚Â¨tres d'entreprise.
- [ ] Un utilisateur d'une autre organisation ne peut ni lire ni modifier les donnÃƒÆ’Ã‚Â©es de l'organisation courante.
- [ ] Les scÃƒÆ’Ã‚Â©narios connexion, dÃƒÆ’Ã‚Â©connexion, oubli de mot de passe, invitation et refus d'accÃƒÆ’Ã‚Â¨s sont couverts par des tests.

### 2.3 ParamÃƒÆ’Ã‚Â¨tres d'entreprise, devises et taxes

**ÃƒÆ’Ã¢â€šÂ¬ faire**

- [ ] CrÃƒÆ’Ã‚Â©er les paramÃƒÆ’Ã‚Â¨tres d'entreprise : nom, logo, coordonnÃƒÆ’Ã‚Â©es, fuseau horaire, locale et devise par dÃƒÆ’Ã‚Â©faut.
- [ ] CrÃƒÆ’Ã‚Â©er la table de rÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence des devises ISO 4217 et un mÃƒÆ’Ã‚Â©canisme de seed idempotent.
- [ ] CrÃƒÆ’Ã‚Â©er les rÃƒÆ’Ã‚Â¨gles de taxe : nom, taux, activation, ordre de prioritÃƒÆ’Ã‚Â© et pÃƒÆ’Ã‚Â©riode de validitÃƒÆ’Ã‚Â©.
- [ ] Appliquer `organization_id` ÃƒÆ’Ã‚Â  toute donnÃƒÆ’Ã‚Â©e appartenant ÃƒÆ’Ã‚Â  une entreprise.
- [ ] DÃƒÆ’Ã‚Â©finir les montants comme entiers en unitÃƒÆ’Ã‚Â© mineure avec `currency_code` ; documenter la rÃƒÆ’Ã‚Â¨gle d'arrondi.

**CritÃƒÆ’Ã‚Â¨res de vÃƒÆ’Ã‚Â©rification**

- [ ] Les donnÃƒÆ’Ã‚Â©es de rÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence peuvent ÃƒÆ’Ã‚Âªtre recrÃƒÆ’Ã‚Â©ÃƒÆ’Ã‚Â©es sans doublon.
- [ ] Deux organisations peuvent avoir des paramÃƒÆ’Ã‚Â¨tres, taxes et devises diffÃƒÆ’Ã‚Â©rents sans fuite de donnÃƒÆ’Ã‚Â©es.
- [ ] Aucune valeur financiÃƒÆ’Ã‚Â¨re n'est calculÃƒÆ’Ã‚Â©e avec un nombre flottant.

### 2.4 MÃƒÆ’Ã‚Â©dias et stockage R2/S3 multi-comptes

**ÃƒÆ’Ã¢â€šÂ¬ faire**

- [ ] Ajouter `aws/aws-sdk-php`, `league/flysystem-aws-s3-v3` et `spatie/laravel-medialibrary`.
- [ ] CrÃƒÆ’Ã‚Â©er `storage_accounts` avec fournisseur, endpoint, rÃƒÆ’Ã‚Â©gion, bucket, prÃƒÆ’Ã‚Â©fixe, poids, quota interne, ÃƒÆ’Ã‚Â©tat, prioritÃƒÆ’Ã‚Â©, santÃƒÆ’Ã‚Â© et `secret_reference`.
- [ ] CrÃƒÆ’Ã‚Â©er une interface `ObjectStorage` et des adaptateurs compatibles R2/S3 ; aucune rÃƒÆ’Ã‚Â¨gle mÃƒÆ’Ã‚Â©tier ne dÃƒÆ’Ã‚Â©pend directement d'un fournisseur.
- [ ] CrÃƒÆ’Ã‚Â©er `StorageAccountSelector` avec round-robin pondÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â©, quota et compteur atomique Redis.
- [ ] Ajouter un circuit breaker : ÃƒÆ’Ã‚Â©tat `degraded`, fenÃƒÆ’Ã‚Âªtre de refroidissement, bascule unique et alerte.
- [ ] CrÃƒÆ’Ã‚Â©er `media_assets` avec compte de stockage, clÃƒÆ’Ã‚Â© objet, checksum, taille, type MIME, variantes et propriÃƒÆ’Ã‚Â©taire mÃƒÆ’Ã‚Â©tier futur.
- [ ] Exposer un flux d'upload prÃƒÆ’Ã‚Â©signÃƒÆ’Ã‚Â© court, limitÃƒÆ’Ã‚Â© au type, ÃƒÆ’Ã‚Â  la taille et ÃƒÆ’Ã‚Â  une clÃƒÆ’Ã‚Â© contrÃƒÆ’Ã‚Â´lÃƒÆ’Ã‚Â©e.
- [ ] VÃƒÆ’Ã‚Â©rifier l'objet par `HeadObject` et son checksum avant de crÃƒÆ’Ã‚Â©er le mÃƒÆ’Ã‚Â©dia ; ne jamais accepter une clÃƒÆ’Ã‚Â© client arbitraire.
- [ ] Ajouter les conversions WebP/AVIF, les tailles responsives et les textes alternatifs.
- [ ] PrÃƒÆ’Ã‚Â©voir un job de migration contrÃƒÆ’Ã‚Â´lÃƒÆ’Ã‚Â© entre comptes et un nettoyage des uploads multipart incomplets.

**CritÃƒÆ’Ã‚Â¨res de vÃƒÆ’Ã‚Â©rification**

- [ ] Deux comptes R2/S3 actifs reÃƒÆ’Ã‚Â§oivent les nouveaux uploads selon leurs poids et quotas.
- [ ] AprÃƒÆ’Ã‚Â¨s un ÃƒÆ’Ã‚Â©chec simulÃƒÆ’Ã‚Â©, le compte en erreur n'est plus sÃƒÆ’Ã‚Â©lectionnÃƒÆ’Ã‚Â© pendant sa fenÃƒÆ’Ã‚Âªtre de refroidissement.
- [ ] Un mÃƒÆ’Ã‚Â©dia existant reste lisible depuis son compte d'origine aprÃƒÆ’Ã‚Â¨s une rotation.
- [ ] Une URL prÃƒÆ’Ã‚Â©signÃƒÆ’Ã‚Â©e expirÃƒÆ’Ã‚Â©e, un type MIME falsifiÃƒÆ’Ã‚Â© ou une clÃƒÆ’Ã‚Â© hors prÃƒÆ’Ã‚Â©fixe sont rejetÃƒÆ’Ã‚Â©s.
- [ ] Une migration ne bascule la rÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence qu'aprÃƒÆ’Ã‚Â¨s vÃƒÆ’Ã‚Â©rification du checksum et de la taille.

### 2.5 Notifications et journal d'activitÃƒÆ’Ã‚Â©

**ÃƒÆ’Ã¢â€šÂ¬ faire**

- [ ] CrÃƒÆ’Ã‚Â©er une notification interne persistÃƒÆ’Ã‚Â©e : destinataire, type, donnÃƒÆ’Ã‚Â©es minimales, date de lecture et lien d'action.
- [ ] Configurer Laravel Notifications avec une implÃƒÆ’Ã‚Â©mentation in-app ; e-mail uniquement pour les ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nements de sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© nÃƒÆ’Ã‚Â©cessaires.
- [ ] CrÃƒÆ’Ã‚Â©er un journal d'activitÃƒÆ’Ã‚Â© append-only pour les actions d'accÃƒÆ’Ã‚Â¨s, utilisateurs, rÃƒÆ’Ã‚Â´les, paramÃƒÆ’Ã‚Â¨tres, stockage et mÃƒÆ’Ã‚Â©dias.
- [ ] Ajouter un identifiant de corrÃƒÆ’Ã‚Â©lation aux requÃƒÆ’Ã‚Âªtes, jobs, notifications et ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nements d'audit.
- [ ] DÃƒÆ’Ã‚Â©finir une politique de rÃƒÆ’Ã‚Â©tention des logs et des ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nements d'audit.

**CritÃƒÆ’Ã‚Â¨res de vÃƒÆ’Ã‚Â©rification**

- [ ] Une modification de rÃƒÆ’Ã‚Â´le, de paramÃƒÆ’Ã‚Â¨tres ou de compte de stockage crÃƒÆ’Ã‚Â©e un ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nement d'audit avec acteur et contexte sÃƒÆ’Ã‚Â»r.
- [ ] Les notifications d'un utilisateur ne sont jamais visibles par un autre utilisateur.
- [ ] Les logs et ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nements ne contiennent ni secret, ni jeton, ni URL prÃƒÆ’Ã‚Â©signÃƒÆ’Ã‚Â©e complÃƒÆ’Ã‚Â¨te.

### 2.6 API, jobs et observabilitÃƒÆ’Ã‚Â©

**ÃƒÆ’Ã¢â€šÂ¬ faire**

- [ ] Exposer `/api/v1` avec format d'erreur unique, pagination, validation Form Request et rÃƒÆ’Ã‚Â©ponses API Resources.
- [ ] GÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rer et publier le contrat OpenAPI ; documenter authentification et erreurs.
- [ ] Configurer Redis, queues Laravel et Horizon ; tous les jobs sont idempotents et corrÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©s.
- [ ] Ajouter une outbox transactionnelle pour les ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nements asynchrones importants.
- [ ] Configurer Pino ou le logger Laravel structurÃƒÆ’Ã‚Â©, OpenTelemetry et Sentry selon l'environnement.
- [ ] Ajouter des endpoints de santÃƒÆ’Ã‚Â© sans donnÃƒÆ’Ã‚Â©es sensibles : application, base, Redis et worker.

**CritÃƒÆ’Ã‚Â¨res de vÃƒÆ’Ã‚Â©rification**

- [ ] Un job ÃƒÆ’Ã‚Â©chouÃƒÆ’Ã‚Â© est visible dans Horizon et peut ÃƒÆ’Ã‚Âªtre relancÃƒÆ’Ã‚Â© sans effet de bord dupliquÃƒÆ’Ã‚Â©.
- [ ] Les erreurs API ont un code stable et ne rÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â¨lent pas de dÃƒÆ’Ã‚Â©tail interne.
- [ ] Un incident simulÃƒÆ’Ã‚Â© est traÃƒÆ’Ã‚Â§able grÃƒÆ’Ã‚Â¢ce ÃƒÆ’Ã‚Â  l'identifiant de corrÃƒÆ’Ã‚Â©lation.

---

## 3. Checklist de validation finale

Cette checklist doit ÃƒÆ’Ã‚Âªtre entiÃƒÆ’Ã‚Â¨rement validÃƒÆ’Ã‚Â©e avant de dÃƒÆ’Ã‚Â©clarer la phase 0 terminÃƒÆ’Ã‚Â©e.

### Fonctionnel

- [ ] Inscription, connexion, dÃƒÆ’Ã‚Â©connexion, vÃƒÆ’Ã‚Â©rification d'e-mail et rÃƒÆ’Ã‚Â©cupÃƒÆ’Ã‚Â©ration de mot de passe fonctionnent.
- [ ] Les rÃƒÆ’Ã‚Â´les et permissions sont appliquÃƒÆ’Ã‚Â©s cÃƒÆ’Ã‚Â´tÃƒÆ’Ã‚Â© serveur.
- [ ] Les paramÃƒÆ’Ã‚Â¨tres d'entreprise, devises et taxes sont isolÃƒÆ’Ã‚Â©s par organisation.
- [ ] Les notifications et l'historique d'activitÃƒÆ’Ã‚Â© sont visibles pour les seuls utilisateurs autorisÃƒÆ’Ã‚Â©s.
- [ ] Un upload mÃƒÆ’Ã‚Â©dia R2/S3 fonctionne avec plusieurs comptes et conserve son emplacement d'origine.

### QualitÃƒÆ’Ã‚Â© et sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â©

- [ ] Les tests unitaires, d'intÃƒÆ’Ã‚Â©gration et les parcours Playwright critiques sont verts.
- [ ] Pint, Larastan/PHPStan, ESLint, Prettier et le build Vite passent en CI.
- [ ] Les migrations s'appliquent sur une base vide et une base de mise ÃƒÆ’Ã‚Â  niveau.
- [ ] Les secrets sont absents du dÃƒÆ’Ã‚Â©pÃƒÆ’Ã‚Â´t, des logs et des rÃƒÆ’Ã‚Â©ponses API.
- [ ] Les rÃƒÆ’Ã‚Â¨gles de quota, circuit breaker, URL prÃƒÆ’Ã‚Â©signÃƒÆ’Ã‚Â©e et contrÃƒÆ’Ã‚Â´le MIME sont testÃƒÆ’Ã‚Â©es.
- [ ] Le contrat OpenAPI et la documentation d'exploitation sont ÃƒÆ’Ã‚Â  jour.

### Exploitation

- [ ] Les conteneurs dÃƒÆ’Ã‚Â©marrent localement avec une seule commande documentÃƒÆ’Ã‚Â©e.
- [ ] Les sauvegardes PostgreSQL et la stratÃƒÆ’Ã‚Â©gie de restauration sont documentÃƒÆ’Ã‚Â©es et testÃƒÆ’Ã‚Â©es.
- [ ] Les alertes pour jobs, stockage, erreurs et santÃƒÆ’Ã‚Â© applicative sont configurÃƒÆ’Ã‚Â©es.
- [ ] Le compte propriÃƒÆ’Ã‚Â©taire peut dÃƒÆ’Ã‚Â©sactiver un compte R2/S3 sans casser la lecture des mÃƒÆ’Ã‚Â©dias existants.

---

## 4. ÃƒÆ’Ã¢â‚¬Â°tat des ÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©ments rÃƒÆ’Ã‚Â©alisÃƒÆ’Ã‚Â©s

| ÃƒÆ’Ã¢â‚¬Â°lÃƒÆ’Ã‚Â©ment | ÃƒÆ’Ã¢â‚¬Â°tat | Preuve / note |
|---|---|---|
| Roadmap dÃƒÆ’Ã‚Â©finie comme source de vÃƒÆ’Ã‚Â©ritÃƒÆ’Ã‚Â© | Fait | DÃƒÆ’Ã‚Â©cision explicite confirmÃƒÆ’Ã‚Â©e. |
| Stack API + React/Vite | Fait (initialisé) | API Laravel 13 (Sanctum) et Frontend React Vite SPA sont intégrés séparément. |
| Standards qualitÃƒÆ’Ã‚Â© et sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© | Fait (documentÃƒÆ’Ã‚Â©) | `docs/engineering/CODE_QUALITY_STANDARDS.md`. |
| Politique SEO/optimisation | Fait (documentÃƒÆ’Ã‚Â©) | SSR, sitemap, mÃƒÆ’Ã‚Â©dias, cache et recherche dÃƒÆ’Ã‚Â©finis. |
| Politique mÃƒÆ’Ã‚Â©dias R2/S3 multi-comptes | Fait (documentÃƒÆ’Ã‚Â©) | Rotation, bascule, migration et URLs prÃƒÆ’Ã‚Â©signÃƒÆ’Ã‚Â©es dÃƒÆ’Ã‚Â©finies. |
| Charte graphique | Fait (socle) | Tokens Forêt & Rouille, polices locales, monogramme et page d'accueil appliqués. |
| Build Vite et SSR | Fait | `pnpm build` est vert. |
| Tests Laravel/Pest | Fait | `php artisan test` : 25 tests, 61 assertions. |
| Code API/React | En cours | Socle backend API, écran public DealerOS migré côté frontend. |
| Infrastructure Docker/CI | En cours | Dockerfile et Docker Compose (PostgreSQL, Redis, MinIO) sont ajoutés ; CI reste à configurer. |
| ModÃƒÆ’Ã‚Â¨le d'accÃƒÆ’Ã‚Â¨s et migrations | Non commencÃƒÆ’Ã‚Â© | ÃƒÆ’Ã¢â€šÂ¬ rÃƒÆ’Ã‚Â©aliser dans les jalons 2.2 et 2.3. |
| Stockage multi-comptes fonctionnel | Non commencÃƒÆ’Ã‚Â© | ÃƒÆ’Ã¢â€šÂ¬ rÃƒÆ’Ã‚Â©aliser dans le jalon 2.4. |
| Notifications, audit, API et observabilitÃƒÆ’Ã‚Â© | Non commencÃƒÆ’Ã‚Â© | ÃƒÆ’Ã¢â€šÂ¬ rÃƒÆ’Ã‚Â©aliser dans les jalons 2.5 et 2.6. |

---

## 5. RÃƒÆ’Ã‚Â¨gles de suivi

- Mettre ÃƒÆ’Ã‚Â  jour la section **ÃƒÆ’Ã¢â‚¬Â°tat des ÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©ments rÃƒÆ’Ã‚Â©alisÃƒÆ’Ã‚Â©s** ÃƒÆ’Ã‚Â  chaque jalon terminÃƒÆ’Ã‚Â©, avec la rÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence de la pull request et les commandes de vÃƒÆ’Ã‚Â©rification exÃƒÆ’Ã‚Â©cutÃƒÆ’Ã‚Â©es.
- Ne cocher une case que lorsqu'elle est testÃƒÆ’Ã‚Â©e ou vÃƒÆ’Ã‚Â©rifiÃƒÆ’Ã‚Â©e ; une implÃƒÆ’Ã‚Â©mentation non validÃƒÆ’Ã‚Â©e reste Ãƒâ€šÃ‚Â« en cours Ãƒâ€šÃ‚Â».
- Tout ajout hors pÃƒÆ’Ã‚Â©rimÃƒÆ’Ã‚Â¨tre doit ÃƒÆ’Ã‚Âªtre reportÃƒÆ’Ã‚Â© ÃƒÆ’Ã‚Â  la phase appropriÃƒÆ’Ã‚Â©e de `docs/Roadmap.md` ou faire l'objet d'une dÃƒÆ’Ã‚Â©cision explicitement approuvÃƒÆ’Ã‚Â©e.
- Le prochain travail autorisÃƒÆ’Ã‚Â© est le jalon **2.1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Socle applicatif et environnement**.

---

## 6. Décision explicite : passage à la Phase 1 avec dette technique documentée

**Décision approuvée le 2026-07-24.** Le périmètre fonctionnel de la Phase 0 défini par `docs/Roadmap.md` (authentification, utilisateurs, rôles, permissions, paramètres d'entreprise, devises, taxes, upload de fichiers, notifications, journal d'activité, API) est considéré comme livré et testé (suite Pest 15/15). Le développement passe à la **Phase 1 — Core Commerce** sans boucler d'abord les jalons d'infrastructure/qualité listés ci-dessus.

Dette technique explicitement différée (à traiter dès que la charge le justifie, pas avant) :

- Pas de CI GitHub Actions, pas de Docker Compose (`postgres`/`redis`/`minio`).
- Pint et Larastan sont installés mais pas exécutés en continu ; Vitest installé sans suite de tests ; Playwright absent.
- Pas de contrat OpenAPI généré, pas de Horizon/queues Redis en place, pas de Sentry/OpenTelemetry.
- Tests backend en SQLite mémoire plutôt que PostgreSQL/Testcontainers comme documenté en §12.2 de `CODE_QUALITY_STANDARDS.md`.
- Clés primaires en `bigint` auto-incrémenté sur toutes les tables existantes, alors que `docs/engineering/CODE_QUALITY_STANDARDS.md` §5.1 impose `UUIDv7`. Point à surveiller : plus des tables Phase 1 (catégories, produits, fournisseurs, prix) sont créées sur ce même schéma, plus une migration ultérieure vers UUIDv7 sera coûteuse.
- `any` TypeScript présent dans une large partie du frontend existant, alors que `CODE_QUALITY_STANDARDS.md` §4.2 l'interdit.

Cette dette n'est pas oubliée : elle est reportée par décision explicite, conformément à la règle de suivi de la section 5.

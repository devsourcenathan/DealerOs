# DealerOS — Plan d'exécution Phase 0 : Foundation

> **Source de vérité fonctionnelle :** `docs/Roadmap.md`.
>
> **Objectif Phase 0 :** livrer une plateforme Laravel/React vide, sûre et observable, sur laquelle les phases commerce pourront être construites sans reprendre les fondations.

| Élément | Valeur |
|---|---|
| Statut | En préparation |
| Périmètre | Authentification, utilisateurs, rôles, permissions, paramètres d'entreprise, devises, taxes, médias, notifications, audit et API |
| Hors périmètre | Catalogue, fournisseurs, prix, clients, commandes, IA, boutique publique, paiements et abonnements |
| Référence qualité | `docs/engineering/CODE_QUALITY_STANDARDS.md` |

---

## 1. Résultat attendu

À la fin de cette phase, un administrateur peut créer son compte, se connecter, configurer son entreprise, inviter ou gérer des utilisateurs, attribuer des rôles, paramétrer devises et taxes, importer un fichier média, consulter les notifications et l'historique d'activité. L'API versionnée, les contrôles de sécurité, les jobs et l'observabilité sont déjà opérationnels.

Le résultat est volontairement une **plateforme vide mais solide** : aucun écran de catalogue ou de commande ne doit être ajouté avant la phase 1.

---

## 2. Ordre d'exécution

### 2.1 Socle applicatif et environnement

**À faire**

- [ ] Créer l'application Laravel avec le starter kit React, Inertia, TypeScript, Tailwind et Vite.
- [ ] Définir les versions supportées : PHP, Laravel, Node.js, Composer et `pnpm`.
- [ ] Ajouter Docker Compose pour l'application, PostgreSQL, Redis et MinIO en développement local.
- [ ] Configurer les environnements (`.env.example`) et la validation des variables au démarrage.
- [ ] Installer Pint, Larastan/PHPStan, ESLint, Prettier, Pest et Vitest.
- [ ] Ajouter les scripts de développement, test, analyse statique, formatage et build de production.
- [ ] Mettre en place GitHub Actions pour lancer ces contrôles sur chaque pull request.

**Critères de vérification**

- [ ] `composer test`, l'analyse statique, le lint frontend et le build Vite réussissent dans un clone propre.
- [ ] L'application démarre via Docker Compose avec PostgreSQL et Redis sans configuration manuelle supplémentaire.
- [ ] Aucune clé, mot de passe ou URL de production n'est présent dans Git.

### 2.2 Identité, utilisateurs et accès

**À faire**

- [ ] Activer l'authentification Laravel Fortify/Starter Kit : inscription, connexion, déconnexion, réinitialisation de mot de passe et vérification d'e-mail.
- [ ] Créer le modèle `organizations` et associer chaque utilisateur à une organisation active dès la phase 0.
- [ ] Créer la gestion des utilisateurs d'une organisation : liste, invitation, activation, désactivation et retrait contrôlé.
- [ ] Ajouter `spatie/laravel-permission` avec les rôles initiaux `owner`, `admin` et `member`.
- [ ] Définir les permissions atomiques et les policies Laravel ; aucun contrôle d'accès ne doit dépendre uniquement de React.
- [ ] Ajouter une limitation de débit sur connexion, réinitialisation et endpoints sensibles.

**Critères de vérification**

- [ ] Un utilisateur non authentifié ne peut pas accéder aux routes protégées.
- [ ] Un `member` ne peut pas modifier les rôles, utilisateurs ou paramètres d'entreprise.
- [ ] Un utilisateur d'une autre organisation ne peut ni lire ni modifier les données de l'organisation courante.
- [ ] Les scénarios connexion, déconnexion, oubli de mot de passe, invitation et refus d'accès sont couverts par des tests.

### 2.3 Paramètres d'entreprise, devises et taxes

**À faire**

- [ ] Créer les paramètres d'entreprise : nom, logo, coordonnées, fuseau horaire, locale et devise par défaut.
- [ ] Créer la table de référence des devises ISO 4217 et un mécanisme de seed idempotent.
- [ ] Créer les règles de taxe : nom, taux, activation, ordre de priorité et période de validité.
- [ ] Appliquer `organization_id` à toute donnée appartenant à une entreprise.
- [ ] Définir les montants comme entiers en unité mineure avec `currency_code` ; documenter la règle d'arrondi.

**Critères de vérification**

- [ ] Les données de référence peuvent être recréées sans doublon.
- [ ] Deux organisations peuvent avoir des paramètres, taxes et devises différents sans fuite de données.
- [ ] Aucune valeur financière n'est calculée avec un nombre flottant.

### 2.4 Médias et stockage R2/S3 multi-comptes

**À faire**

- [ ] Ajouter `aws/aws-sdk-php`, `league/flysystem-aws-s3-v3` et `spatie/laravel-medialibrary`.
- [ ] Créer `storage_accounts` avec fournisseur, endpoint, région, bucket, préfixe, poids, quota interne, état, priorité, santé et `secret_reference`.
- [ ] Créer une interface `ObjectStorage` et des adaptateurs compatibles R2/S3 ; aucune règle métier ne dépend directement d'un fournisseur.
- [ ] Créer `StorageAccountSelector` avec round-robin pondéré, quota et compteur atomique Redis.
- [ ] Ajouter un circuit breaker : état `degraded`, fenêtre de refroidissement, bascule unique et alerte.
- [ ] Créer `media_assets` avec compte de stockage, clé objet, checksum, taille, type MIME, variantes et propriétaire métier futur.
- [ ] Exposer un flux d'upload présigné court, limité au type, à la taille et à une clé contrôlée.
- [ ] Vérifier l'objet par `HeadObject` et son checksum avant de créer le média ; ne jamais accepter une clé client arbitraire.
- [ ] Ajouter les conversions WebP/AVIF, les tailles responsives et les textes alternatifs.
- [ ] Prévoir un job de migration contrôlé entre comptes et un nettoyage des uploads multipart incomplets.

**Critères de vérification**

- [ ] Deux comptes R2/S3 actifs reçoivent les nouveaux uploads selon leurs poids et quotas.
- [ ] Après un échec simulé, le compte en erreur n'est plus sélectionné pendant sa fenêtre de refroidissement.
- [ ] Un média existant reste lisible depuis son compte d'origine après une rotation.
- [ ] Une URL présignée expirée, un type MIME falsifié ou une clé hors préfixe sont rejetés.
- [ ] Une migration ne bascule la référence qu'après vérification du checksum et de la taille.

### 2.5 Notifications et journal d'activité

**À faire**

- [ ] Créer une notification interne persistée : destinataire, type, données minimales, date de lecture et lien d'action.
- [ ] Configurer Laravel Notifications avec une implémentation in-app ; e-mail uniquement pour les événements de sécurité nécessaires.
- [ ] Créer un journal d'activité append-only pour les actions d'accès, utilisateurs, rôles, paramètres, stockage et médias.
- [ ] Ajouter un identifiant de corrélation aux requêtes, jobs, notifications et événements d'audit.
- [ ] Définir une politique de rétention des logs et des événements d'audit.

**Critères de vérification**

- [ ] Une modification de rôle, de paramètres ou de compte de stockage crée un événement d'audit avec acteur et contexte sûr.
- [ ] Les notifications d'un utilisateur ne sont jamais visibles par un autre utilisateur.
- [ ] Les logs et événements ne contiennent ni secret, ni jeton, ni URL présignée complète.

### 2.6 API, jobs et observabilité

**À faire**

- [ ] Exposer `/api/v1` avec format d'erreur unique, pagination, validation Form Request et réponses API Resources.
- [ ] Générer et publier le contrat OpenAPI ; documenter authentification et erreurs.
- [ ] Configurer Redis, queues Laravel et Horizon ; tous les jobs sont idempotents et corrélés.
- [ ] Ajouter une outbox transactionnelle pour les événements asynchrones importants.
- [ ] Configurer Pino ou le logger Laravel structuré, OpenTelemetry et Sentry selon l'environnement.
- [ ] Ajouter des endpoints de santé sans données sensibles : application, base, Redis et worker.

**Critères de vérification**

- [ ] Un job échoué est visible dans Horizon et peut être relancé sans effet de bord dupliqué.
- [ ] Les erreurs API ont un code stable et ne révèlent pas de détail interne.
- [ ] Un incident simulé est traçable grâce à l'identifiant de corrélation.

---

## 3. Checklist de validation finale

Cette checklist doit être entièrement validée avant de déclarer la phase 0 terminée.

### Fonctionnel

- [ ] Inscription, connexion, déconnexion, vérification d'e-mail et récupération de mot de passe fonctionnent.
- [ ] Les rôles et permissions sont appliqués côté serveur.
- [ ] Les paramètres d'entreprise, devises et taxes sont isolés par organisation.
- [ ] Les notifications et l'historique d'activité sont visibles pour les seuls utilisateurs autorisés.
- [ ] Un upload média R2/S3 fonctionne avec plusieurs comptes et conserve son emplacement d'origine.

### Qualité et sécurité

- [ ] Les tests unitaires, d'intégration et les parcours Playwright critiques sont verts.
- [ ] Pint, Larastan/PHPStan, ESLint, Prettier et le build Vite passent en CI.
- [ ] Les migrations s'appliquent sur une base vide et une base de mise à niveau.
- [ ] Les secrets sont absents du dépôt, des logs et des réponses API.
- [ ] Les règles de quota, circuit breaker, URL présignée et contrôle MIME sont testées.
- [ ] Le contrat OpenAPI et la documentation d'exploitation sont à jour.

### Exploitation

- [ ] Les conteneurs démarrent localement avec une seule commande documentée.
- [ ] Les sauvegardes PostgreSQL et la stratégie de restauration sont documentées et testées.
- [ ] Les alertes pour jobs, stockage, erreurs et santé applicative sont configurées.
- [ ] Le compte propriétaire peut désactiver un compte R2/S3 sans casser la lecture des médias existants.

---

## 4. État des éléments réalisés

| Élément | État | Preuve / note |
|---|---|---|
| Roadmap définie comme source de vérité | Fait | Décision explicite confirmée. |
| Stack Laravel + React/Vite | Fait (documenté) | Standards mis à jour ; aucune application n'est encore initialisée. |
| Standards qualité et sécurité | Fait (documenté) | `docs/engineering/CODE_QUALITY_STANDARDS.md`. |
| Politique SEO/optimisation | Fait (documenté) | SSR, sitemap, médias, cache et recherche définis. |
| Politique médias R2/S3 multi-comptes | Fait (documenté) | Rotation, bascule, migration et URLs présignées définies. |
| Code Laravel/React | Non commencé | À réaliser dans le jalon 2.1. |
| Infrastructure Docker/CI | Non commencé | À réaliser dans le jalon 2.1. |
| Modèle d'accès et migrations | Non commencé | À réaliser dans les jalons 2.2 et 2.3. |
| Stockage multi-comptes fonctionnel | Non commencé | À réaliser dans le jalon 2.4. |
| Notifications, audit, API et observabilité | Non commencé | À réaliser dans les jalons 2.5 et 2.6. |

---

## 5. Règles de suivi

- Mettre à jour la section **État des éléments réalisés** à chaque jalon terminé, avec la référence de la pull request et les commandes de vérification exécutées.
- Ne cocher une case que lorsqu'elle est testée ou vérifiée ; une implémentation non validée reste « en cours ».
- Tout ajout hors périmètre doit être reporté à la phase appropriée de `docs/Roadmap.md` ou faire l'objet d'une décision explicitement approuvée.
- Le prochain travail autorisé est le jalon **2.1 — Socle applicatif et environnement**.
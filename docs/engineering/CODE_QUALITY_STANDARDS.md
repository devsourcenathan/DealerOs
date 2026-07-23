# DealerOS ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Standards de qualitÃƒÆ’Ã‚Â© et d'ingÃƒÆ’Ã‚Â©nierie

> RÃƒÆ’Ã‚Â¨gles obligatoires pour chaque contribution humaine ou assistÃƒÆ’Ã‚Â©e par IA.

| | |
|---|---|
| **Statut** | **OBLIGATOIRE.** Un changement qui ne respecte pas ces rÃƒÆ’Ã‚Â¨gles ne doit pas ÃƒÆ’Ã‚Âªtre fusionnÃƒÆ’Ã‚Â©. |
| **PortÃƒÆ’Ã‚Â©e** | Toutes les applications, packages, scripts, migrations, infrastructures et tests de DealerOS. |
| **Objectif** | Construire progressivement un ERP fiable, mobile-first et API-first pour les revendeurs, d'abord pour un usage personnel puis pour un SaaS multi-entreprises. |
| **Documents liÃƒÆ’Ã‚Â©s** | `docs/BRIEF.md` et `docs/Roadmap.md`. |

---

## 1. Principes de dÃƒÆ’Ã‚Â©cision

1. **La valeur avant la sophistication.** Chaque phase de la roadmap doit livrer un produit rÃƒÆ’Ã‚Â©ellement utilisable. Ne pas construire maintenant une capacitÃƒÆ’Ã‚Â© prÃƒÆ’Ã‚Â©vue pour une phase ultÃƒÆ’Ã‚Â©rieure.
2. **Monolithe modulaire avant microservices.** Le domaine est dÃƒÆ’Ã‚Â©coupÃƒÆ’Ã‚Â© en modules indÃƒÆ’Ã‚Â©pendants dans un mÃƒÆ’Ã‚Âªme dÃƒÆ’Ã‚Â©ploiement. Un service sÃƒÆ’Ã‚Â©parÃƒÆ’Ã‚Â© ne se justifie que par une contrainte mesurÃƒÆ’Ã‚Â©e de disponibilitÃƒÆ’Ã‚Â©, de sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© ou de charge.
3. **Source de vÃƒÆ’Ã‚Â©ritÃƒÆ’Ã‚Â© unique.** Les produits, prix, fournisseurs, commandes et clients ont chacun une source mÃƒÆ’Ã‚Â©tier autoritaire. Les vues, exports, tableaux de bord et index de recherche sont dÃƒÆ’Ã‚Â©rivÃƒÆ’Ã‚Â©s et reconstruisibles.
4. **La clartÃƒÆ’Ã‚Â© avant l'astuce.** Une solution claire, testable et explicite prÃƒÆ’Ã‚Â©vaut toujours sur une abstraction ingÃƒÆ’Ã‚Â©nieuse difficile ÃƒÆ’Ã‚Â  vÃƒÆ’Ã‚Â©rifier.
5. **SÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© et confidentialitÃƒÆ’Ã‚Â© par dÃƒÆ’Ã‚Â©faut.** Les donnÃƒÆ’Ã‚Â©es commerciales et personnelles ne sont collectÃƒÆ’Ã‚Â©es, lues, journalisÃƒÆ’Ã‚Â©es et partagÃƒÆ’Ã‚Â©es qu'au strict nÃƒÆ’Ã‚Â©cessaire.
6. **Toute contribution est assumÃƒÆ’Ã‚Â©e.** Le dÃƒÆ’Ã‚Â©veloppeur qui soumet le changement est responsable de chaque ligne, y compris du code gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â© par une IA.

---

## 2. Stack de rÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence

Cette stack est le choix par dÃƒÆ’Ã‚Â©faut. Toute dÃƒÆ’Ã‚Â©rogation doit ÃƒÆ’Ã‚Âªtre motivÃƒÆ’Ã‚Â©e dans la pull request et validÃƒÆ’Ã‚Â©e en revue.

| Besoin | Technologie retenue | RÃƒÆ’Ã‚Â¨gle d'usage |
|---|---|---|
| Gestionnaires de paquets | Composer + `pnpm` | Composer gÃ¨re PHP ; `pnpm` gÃ¨re les dÃ©pendances frontend. |
| Application web | Laravel React Starter Kit, Inertia, React, TypeScript et Vite | Application mobile-first dans `resources/js`, rendue par Laravel. |
| Design system | Tailwind CSS + composants accessibles dÃƒÆ’Ã‚Â©rivÃƒÆ’Ã‚Â©s de shadcn/ui | Les composants mÃƒÆ’Ã‚Â©tier composent le design system ; ils ne le dupliquent pas. |
| Formulaires et validation client | React Hook Form + Zod | La validation UX ne remplace jamais la validation serveur. |
| Backend et API | Laravel, PHP, API Resources, REST + OpenAPI | RÃ¨gles mÃ©tier, API versionnÃ©e et rendu Inertia dans une seule application. |
| Validation | Laravel Form Requests cÃ´tÃ© serveur ; Zod cÃ´tÃ© React | Toute donnÃ©e externe est validÃ©e avant d'entrer dans le domaine. |
| Base de donnÃƒÆ’Ã‚Â©es | PostgreSQL | Base relationnelle de rÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rence ; `JSONB` est rÃƒÆ’Ã‚Â©servÃƒÆ’Ã‚Â© aux attributs rÃƒÆ’Ã‚Â©ellement variables. |
| AccÃ¨s aux donnÃ©es | Eloquent ORM + migrations Laravel versionnÃ©es | RequÃªtes encapsulÃ©es dans les modules ; SQL DDL exceptionnel uniquement en migration. |
| Cache et traitements asynchrones | Redis, Laravel Queues et Horizon | Import, gÃ©nÃ©ration de catalogue/PDF, publication et IA sont des jobs idempotents. |
| Médias et fichiers | Cloudflare R2 et Amazon S3 via l'API compatible S3 | Plusieurs comptes configurables, sélection rotative des nouveaux uploads et métadonnées en base. |
| Authentification | Laravel Fortify/Starter Kit, Sanctum et Argon2id | Les permissions sont toujours contrÃ´lÃ©es cÃ´tÃ© serveur. |
| Autorisations | `spatie/laravel-permission` | Les rÃ´les et permissions sont contrÃ´lÃ©s par des policies Laravel. |
| Tests | Pest/PHPUnit, Vitest, Playwright et Testcontainers | Unitaires, intÃ©gration PostgreSQL/Redis et parcours critiques de bout en bout. |
| ObservabilitÃƒÆ’Ã‚Â© | Pino, OpenTelemetry, Sentry | Logs structurÃƒÆ’Ã‚Â©s, traces et alertes sans secrets ni donnÃƒÆ’Ã‚Â©es personnelles. |
| DÃ©ploiement | Docker, Docker Compose, CI GitHub Actions et Laravel Octane | MÃªme image applicative en prÃ©production et production. |

### 2.1 DÃƒÆ’Ã‚Â©cisions structurantes

- **PostgreSQL plutÃƒÆ’Ã‚Â´t que MongoDB :** fournisseurs, produits, prix, clients et commandes sont relationnels, transactionnels et nÃƒÆ’Ã‚Â©cessitent des contraintes fortes. Les attributs de produit variables utilisent `JSONB` avec un schÃƒÆ’Ã‚Â©ma de catÃƒÆ’Ã‚Â©gorie validÃƒÆ’Ã‚Â© ; les attributs frÃƒÆ’Ã‚Â©quemment filtrÃƒÆ’Ã‚Â©s reÃƒÆ’Ã‚Â§oivent un index adaptÃƒÆ’Ã‚Â©.
- **Laravel + Inertia plutÃ´t qu'une SPA React isolÃ©e :** les routes, l'authentification, les donnÃ©es et le rendu serveur restent cohÃ©rents ; l'API REST demeure disponible pour le mobile et les intÃ©grations.
- **Jobs plutÃƒÆ’Ã‚Â´t que traitements dans une requÃƒÆ’Ã‚Âªte :** aucun import, appel IA, export PDF ou publication sociale ne bloque une rÃƒÆ’Ã‚Â©ponse HTTP.
- **IA derriÃƒÆ’Ã‚Â¨re un adaptateur :** prompts versionnÃƒÆ’Ã‚Â©s, entrÃƒÆ’Ã‚Â©es minimisÃƒÆ’Ã‚Â©es, sortie validÃƒÆ’Ã‚Â©e et approbation humaine avant toute action externe. L'IA est introduite ÃƒÆ’Ã‚Â  la phase 2, pas avant.
- **Multi-entreprise prÃƒÆ’Ã‚Â©parÃƒÆ’Ã‚Â© dÃƒÆ’Ã‚Â¨s le dÃƒÆ’Ã‚Â©part :** crÃƒÆ’Ã‚Â©er une `organization` dÃƒÆ’Ã‚Â¨s la phase 0 et associer les donnÃƒÆ’Ã‚Â©es mÃƒÆ’Ã‚Â©tier ÃƒÆ’Ã‚Â  son contexte. Ne pas exposer les fonctions SaaS (facturation, marketplace) avant la phase 5.

---

### 2.2 Plugins d'optimisation et SEO

| Besoin | Package ou mÃ©canisme | RÃ¨gle |
|---|---|---|
| IntÃ©gration React | `laravel-vite-plugin`, `@vitejs/plugin-react`, `@inertiajs/react` | Utiliser la configuration du starter kit Laravel ; ne pas crÃ©er une SPA sÃ©parÃ©e. |
| SEO rendu serveur | Inertia SSR | Obligatoire pour les pages publiques : boutique, catÃ©gories et fiches produits. |
| MÃ©tadonnÃ©es | `react-helmet-async` avec SSR | Chaque page publique dÃ©finit titre, description, canonical, Open Graph et Twitter Card. |
| Sitemap | `spatie/laravel-sitemap` | GÃ©nÃ©rer `sitemap.xml` depuis les produits et catÃ©gories publiÃ©s ; exclure les donnÃ©es privÃ©es. |
| URL SEO | `spatie/laravel-sluggable` | Slugs uniques, stables, lisibles et redirigÃ©s en 301 lorsqu'ils changent. |
| Images | `spatie/laravel-medialibrary` + conversions WebP/AVIF | Produire les tailles adaptÃ©es, des images responsives et des textes alternatifs obligatoires. |
| Cache public | `spatie/laravel-responsecache` | Cacher uniquement les pages publiques ; invalider au changement de produit, prix ou publication. |
| Recherche catalogue | Laravel Scout + Meilisearch | Index asynchrone et reconstructible ; PostgreSQL reste la source de vÃ©ritÃ©. |
| Compression des assets | Build Vite + Brotli/Gzip au proxy web | DÃ©couper par route, charger les mÃ©dias Ã  la demande et fixer un budget de bundle. |

Les plugins ne remplacent pas une bonne architecture : le HTML indexable est rendu cÃ´tÃ© serveur, `robots.txt` et le sitemap sont servis par Laravel, et les pages authentifiÃ©es ne sont jamais indexÃ©es.

---
### 2.3 Stockage média multi-comptes R2/S3

DealerOS supporte plusieurs comptes Cloudflare R2 et Amazon S3. R2 est utilisé via son API compatible S3 ; l'application manipule donc une interface de stockage unique fondée sur `aws/aws-sdk-php` et `league/flysystem-aws-s3-v3`.

1. **Registre de comptes.** La table `storage_accounts` contient : fournisseur (`r2` ou `s3`), nom, endpoint, région, bucket, préfixe, poids, quota interne, état (`active`, `degraded`, `disabled`), priorité, dernier contrôle et référence de secret. Les clés d'accès ne sont jamais renvoyées au client ni consignées dans les logs.
2. **Secrets.** Les identifiants sont conservés dans un gestionnaire de secrets et référencés par `secret_reference`. Une solution transitoire peut utiliser des champs chiffrés par Laravel, avec rotation documentée des clés ; les valeurs en clair dans la base ou `.env` sont interdites.
3. **Rotation pondérée.** Pour chaque nouvel upload, `StorageAccountSelector` choisit uniquement un compte actif, sain et sous son quota, selon un round-robin pondéré. Le compteur de sélection est atomique dans Redis afin que les requêtes concurrentes ne surchargent pas le même compte.
4. **Bascule.** En cas d'erreur réseau, de quota fournisseur ou d'authentification, le compte passe en circuit ouvert (`degraded`) pendant une durée limitée, l'upload est essayé une seule fois sur le compte éligible suivant, puis l'incident est journalisé et alerté. Ne jamais boucler indéfiniment ni masquer un échec d'upload.
5. **Emplacement immuable.** `media_assets` enregistre `storage_account_id`, bucket, clé objet, checksum, taille, type MIME et variantes. Une lecture ou une URL signée utilise toujours le compte enregistré par ce média ; la rotation ne déplace jamais un objet existant.
6. **Migration contrôlée.** Un worker peut copier un média vers un autre compte pour rééquilibrage ou retrait d'un compte. Il vérifie checksum et taille, écrit la nouvelle localisation dans une transaction, puis supprime l'original uniquement après une période de rétention explicite.
7. **Uploads directs.** L'API sélectionne le compte et émet une URL présignée PUT/POST courte, bornée à une clé, taille et type MIME. Le navigateur ne reçoit aucune clé R2/S3 ; l'API confirme ensuite l'objet avec `HeadObject` avant de créer le média.
8. **Préfixes et isolation.** Toute clé commence par `organizations/<organization_id>/...`. Les comptes R2/S3 disposent de permissions minimales limitées aux buckets et préfixes nécessaires.
9. **Gros fichiers.** Les fichiers dépassant le seuil défini utilisent un upload multipart ; les uploads incomplets sont annulés et nettoyés par job planifié.
10. **Exploitation.** Exposer par compte : espace alloué/utilisé, taux d'échec, latence, objets orphelins et état du circuit. Un compte désactivé ne reçoit plus d'écriture mais reste lisible jusqu'à migration complète.

---
## 3. Architecture et frontières

### 3.1 Modules mÃƒÆ’Ã‚Â©tier

Les modules initiaux sont : identitÃƒÆ’Ã‚Â© et accÃƒÆ’Ã‚Â¨s, organisations, paramÃƒÆ’Ã‚Â¨tres, fichiers, audit, catÃƒÆ’Ã‚Â©gories et attributs, catalogue, fournisseurs, prix, clients, commandes, publication et rapports. Les modules futurs (IA, paiements, livraison, abonnements) restent sÃƒÆ’Ã‚Â©parÃƒÆ’Ã‚Â©s jusqu'ÃƒÆ’Ã‚Â  leur phase de roadmap.

1. Chaque module possÃƒÆ’Ã‚Â¨de son API publique minimale et masque ses dÃƒÆ’Ã‚Â©tails de persistance.
2. Un module ne lit ni n'ÃƒÆ’Ã‚Â©crit directement les tables internes d'un autre module. Il passe par le service ou contrat public de celui-ci.
3. Les contrÃ´leurs restent minces ; les cas d'usage contiennent les rÃ¨gles mÃ©tier ; les modÃ¨les et requÃªtes Eloquent restent isolÃ©s dans leur module.
4. Les adaptateurs encapsulent chaque fournisseur externe (rÃƒÆ’Ã‚Â©seau social, modÃƒÆ’Ã‚Â¨le IA, stockage, paiement, e-mail). Le domaine ne dÃƒÆ’Ã‚Â©pend jamais d'un SDK fournisseur.
5. Les dÃ©pendances pointent vers le domaine : le domaine ne dÃ©pend ni de Laravel, ni d'Eloquent, ni de Redis, ni de React.
6. Un ÃƒÆ’Ã‚Â©vÃƒÆ’Ã‚Â©nement mÃƒÆ’Ã‚Â©tier est ÃƒÆ’Ã‚Â©mis aprÃƒÆ’Ã‚Â¨s une transaction rÃƒÆ’Ã‚Â©ussie via une outbox transactionnelle. Les workers le consomment de faÃƒÆ’Ã‚Â§on idempotente.

### 3.2 Organisation du code

```text
apps/
  api/src/modules/<module>/{domain,application,infrastructure,presentation}/
  web/src/{app,features,components}/
packages/
  api-client/  config/  ui/  types/
```

- Un fichier exprime un concept principal ; utiliser `kebab-case` pour les fichiers.
- Les contrats, DTO et schÃƒÆ’Ã‚Â©mas sont sÃƒÆ’Ã‚Â©parÃƒÆ’Ã‚Â©s des implÃƒÆ’Ã‚Â©mentations quand cela amÃƒÆ’Ã‚Â©liore la lecture.
- ÃƒÆ’Ã¢â‚¬Â°viter les dossiers `utils` fourre-tout. Nommer le concept rÃƒÆ’Ã‚Â©el ou crÃƒÆ’Ã‚Â©er une primitive partagÃƒÆ’Ã‚Â©e explicitement.
- Fonctions courtes et une seule abstraction par fonction. Au-delÃƒÆ’Ã‚Â  d'environ 40 lignes, 4 paramÃƒÆ’Ã‚Â¨tres ou 400 lignes par fichier, rÃƒÆ’Ã‚Â©ÃƒÆ’Ã‚Â©valuer la conception.

---

## 4. TypeScript et conventions

1. TypeScript est en mode `strict`. Ne jamais dÃƒÆ’Ã‚Â©sactiver une rÃƒÆ’Ã‚Â¨gle stricte pour contourner une erreur.
2. `any` est interdit. Utiliser `unknown`, puis rÃƒÆ’Ã‚Â©duire explicitement le type.
3. `@ts-ignore` et les assertions non nulles (`!`) sont interdits, sauf exception documentÃƒÆ’Ã‚Â©e avec issue liÃƒÆ’Ã‚Â©e et date de suppression.
4. Valider toutes les entrÃƒÆ’Ã‚Â©es externes : HTTP, variables d'environnement, fichiers importÃƒÆ’Ã‚Â©s, webhooks et rÃƒÆ’Ã‚Â©ponses de fournisseurs.
5. PrÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rer les unions discriminÃƒÆ’Ã‚Â©es et types prÃƒÆ’Ã‚Â©cis aux boolÃƒÆ’Ã‚Â©ens ambigus ou aux `string` libres pour les ÃƒÆ’Ã‚Â©tats.
6. Utiliser `const`, `readonly` et des valeurs immuables par dÃƒÆ’Ã‚Â©faut.
7. Noms explicites : fonctions verbales, classes/types nominaux, boolÃƒÆ’Ã‚Â©ens `is*`, `has*` ou `can*`. Les unitÃƒÆ’Ã‚Â©s font partie du nom (`delayMs`, `quantity`, `amountMinor`).
8. Aucun nombre ou texte mÃƒÆ’Ã‚Â©tier magique : dÃƒÆ’Ã‚Â©clarer une constante nommÃƒÆ’Ã‚Â©e ou une valeur configurÃƒÆ’Ã‚Â©e.

---

## 5. DonnÃƒÆ’Ã‚Â©es, catalogue et commerce

### 5.1 ModÃƒÆ’Ã‚Â©lisation

1. PostgreSQL est la source de vÃƒÆ’Ã‚Â©ritÃƒÆ’Ã‚Â©. Les clÃƒÆ’Ã‚Â©s primaires sont des UUIDv7 ; les dates sont en `TIMESTAMPTZ` UTC.
2. Toutes les tables sont en `snake_case`, noms pluriels, colonnes explicites (`supplier_id`, `created_at`, `currency_code`).
3. Toute donnÃƒÆ’Ã‚Â©e appartenant ÃƒÆ’Ã‚Â  une entreprise porte `organization_id` dÃƒÆ’Ã‚Â¨s qu'elle est crÃƒÆ’Ã‚Â©ÃƒÆ’Ã‚Â©e. Le contexte d'organisation est dÃƒÆ’Ã‚Â©terminÃƒÆ’Ã‚Â© cÃƒÆ’Ã‚Â´tÃƒÆ’Ã‚Â© API, jamais acceptÃƒÆ’Ã‚Â© aveuglÃƒÆ’Ã‚Â©ment depuis le client.
4. Les identifiants mÃƒÆ’Ã‚Â©tier et codes importÃƒÆ’Ã‚Â©s possÃƒÆ’Ã‚Â¨dent des contraintes uniques au bon pÃƒÆ’Ã‚Â©rimÃƒÆ’Ã‚Â¨tre, gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©ralement `(organization_id, code)`.
5. Les suppressions de donnÃƒÆ’Ã‚Â©es commerciales sont exceptionnelles : prÃƒÆ’Ã‚Â©fÃƒÆ’Ã‚Â©rer un ÃƒÆ’Ã‚Â©tat, un archivage ou une annulation traÃƒÆ’Ã‚Â§able lorsque l'historique est utile.

### 5.2 Attributs dynamiques

1. Une catÃƒÆ’Ã‚Â©gorie dÃƒÆ’Ã‚Â©finit les attributs autorisÃƒÆ’Ã‚Â©s, leur type, unitÃƒÆ’Ã‚Â©, caractÃƒÆ’Ã‚Â¨re obligatoire et rÃƒÆ’Ã‚Â¨gles de validation.
2. Les valeurs d'attributs d'un produit sont stockÃƒÆ’Ã‚Â©es en `JSONB` uniquement aprÃƒÆ’Ã‚Â¨s validation contre le schÃƒÆ’Ã‚Â©ma de sa catÃƒÆ’Ã‚Â©gorie.
3. Ne pas crÃƒÆ’Ã‚Â©er une colonne par attribut ni utiliser un modÃƒÆ’Ã‚Â¨le EAV gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rique sans besoin mesurÃƒÆ’Ã‚Â©.
4. Les attributs servant couramment au filtrage, tri ou rapprochement disposent d'index PostgreSQL et de tests de performance.
5. Les changements de schÃƒÆ’Ã‚Â©ma d'attribut restent compatibles avec les produits existants ou comprennent une migration de donnÃƒÆ’Ã‚Â©es.

### 5.3 Prix, marges et quantitÃƒÆ’Ã‚Â©s

1. Tout montant est un entier en unitÃƒÆ’Ã‚Â© mineure et porte un `currency_code`. Les flottants sont interdits pour les calculs financiers.
2. Une marge, remise ou taxe indique explicitement son unitÃƒÆ’Ã‚Â© (`*_pct`, `*_rate`, `*_minor`) et sa rÃƒÆ’Ã‚Â¨gle d'arrondi.
3. Les calculs de prix et marge vivent dans le domaine, jamais dans l'UI, les contrÃƒÆ’Ã‚Â´leurs ou les workers.
4. Toute modification de prix fournisseur ou de prix de vente crÃƒÆ’Ã‚Â©e une entrÃƒÆ’Ã‚Â©e d'historique avec auteur, date et motif si disponible.
5. Les transitions de commande sont une machine ÃƒÆ’Ã‚Â  ÃƒÆ’Ã‚Â©tats validÃƒÆ’Ã‚Â©e. Une transition invalide ÃƒÆ’Ã‚Â©choue explicitement et est testÃƒÆ’Ã‚Â©e.
6. Les mutations commerciales sensibles utilisent une transaction courte, un contrÃƒÆ’Ã‚Â´le d'autorisation et une stratÃƒÆ’Ã‚Â©gie d'idempotence lorsque la requÃƒÆ’Ã‚Âªte peut ÃƒÆ’Ã‚Âªtre rejouÃƒÆ’Ã‚Â©e.

---

## 6. API, jobs et intÃƒÆ’Ã‚Â©grations

1. L'API est REST, versionnÃƒÆ’Ã‚Â©e (`/v1`) et dÃƒÆ’Ã‚Â©crite par OpenAPI. Toute modification publique actualise le contrat et le client gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â©.
2. Les erreurs API suivent un format unique : code stable, statut HTTP, message sÃƒÆ’Ã‚Â»r et mÃƒÆ’Ã‚Â©tadonnÃƒÆ’Ã‚Â©es non sensibles. Ne jamais exposer une erreur interne brute.
3. Les opÃƒÆ’Ã‚Â©rations de crÃƒÆ’Ã‚Â©ation externes acceptent une clÃƒÆ’Ã‚Â© d'idempotence ; les webhooks vÃƒÆ’Ã‚Â©rifient signature, horodatage et dÃƒÆ’Ã‚Â©duplication.
4. Un job contient un identifiant de corrÃƒÆ’Ã‚Â©lation, un payload minimal et une clÃƒÆ’Ã‚Â© d'idempotence. Il est rejouable sans doublonner une publication ou un document.
5. Les actions non rÃƒÆ’Ã‚Â©versibles vers un canal externe conservent leur ÃƒÆ’Ã‚Â©tat : prÃƒÆ’Ã‚Â©parÃƒÆ’Ã‚Â©e, envoyÃƒÆ’Ã‚Â©e, confirmÃƒÆ’Ã‚Â©e, ÃƒÆ’Ã‚Â©chouÃƒÆ’Ã‚Â©e. Les erreurs sont visibles et rejouables de maniÃƒÆ’Ã‚Â¨re contrÃƒÆ’Ã‚Â´lÃƒÆ’Ã‚Â©e.
6. Les limites de dÃƒÆ’Ã‚Â©bit, timeouts et retries sont explicites par intÃƒÆ’Ã‚Â©gration. Un retry utilise un backoff ; il ne boucle jamais indÃƒÆ’Ã‚Â©finiment.
7. Les imports CSV/Excel produisent un aperÃƒÆ’Ã‚Â§u des erreurs avant mutation, puis un rapport traÃƒÆ’Ã‚Â§able des lignes crÃƒÆ’Ã‚Â©ÃƒÆ’Ã‚Â©es, mises ÃƒÆ’Ã‚Â  jour et rejetÃƒÆ’Ã‚Â©es.

---

## 7. SÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© et confidentialitÃƒÆ’Ã‚Â©

1. Authentifier et autoriser chaque opÃƒÆ’Ã‚Â©ration protÃƒÆ’Ã‚Â©gÃƒÆ’Ã‚Â©e cÃƒÆ’Ã‚Â´tÃƒÆ’Ã‚Â© API. L'interface ne constitue jamais une barriÃƒÆ’Ã‚Â¨re de sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â©.
2. Utiliser Argon2id pour les mots de passe, cookies sÃƒÆ’Ã‚Â©curisÃƒÆ’Ã‚Â©s pour les sessions web, rotation des jetons et limitation de dÃƒÆ’Ã‚Â©bit sur les routes sensibles.
3. Appliquer le principe du moindre privilÃƒÆ’Ã‚Â¨ge aux rÃƒÆ’Ã‚Â´les, comptes de base, buckets, workers et clÃƒÆ’Ã‚Â©s API.
4. Aucun secret dans le code, les tests, les exemples, les logs ou Git. Les secrets viennent de variables d'environnement validÃƒÆ’Ã‚Â©es et d'un gestionnaire de secrets en production.
5. PrÃ©venir les injections par Eloquent, le Query Builder et la validation. Le SQL brut est interdit en application ; une migration DDL exceptionnelle doit Ãªtre revue et testÃ©e.
6. Les fichiers sont contrôlés par taille, type réel et autorisation avant accès ; les uploads directs utilisent des URL présignées courtes et les objets privés des URL signées à durée limitée.
7. Journaliser les actions d'administration et les mutations commerciales importantes, sans mots de passe, jetons, corps complets de requÃƒÆ’Ã‚Âªte ou donnÃƒÆ’Ã‚Â©es clients inutiles.
8. Configurer CORS explicitement, des en-tÃƒÆ’Ã‚Âªtes de sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© et des limites de taille de requÃƒÆ’Ã‚Âªte. Ne jamais dÃƒÆ’Ã‚Â©sactiver TLS ou la vÃƒÆ’Ã‚Â©rification de certificat.

---

## 8. Gestion des erreurs et observabilitÃƒÆ’Ã‚Â©

1. Ne jamais absorber une erreur avec `catch {}`. La gÃƒÆ’Ã‚Â©rer, l'enrichir avec du contexte sÃƒÆ’Ã‚Â»r ou la propager.
2. Une erreur attendue de domaine est un rÃƒÆ’Ã‚Â©sultat typÃƒÆ’Ã‚Â© ou une exception applicative avec un code stable ; une erreur inattendue est capturÃƒÆ’Ã‚Â©e au bord de l'application et suivie.
3. Les logs sont structurÃƒÆ’Ã‚Â©s avec niveau, identifiant de corrÃƒÆ’Ã‚Â©lation, module et action. `console.log` est interdit en code de production.
4. Les mÃƒÆ’Ã‚Â©triques suivent au minimum les erreurs, latences, jobs ÃƒÆ’Ã‚Â©chouÃƒÆ’Ã‚Â©s, files en attente et intÃƒÆ’Ã‚Â©grations externes.
5. Les alertes ciblent les ÃƒÆ’Ã‚Â©checs persistants, saturation des queues, ÃƒÆ’Ã‚Â©checs de migration, erreurs d'autorisation anormales et ÃƒÆ’Ã‚Â©checs de publication.

---

## 9. Tests et qualitÃƒÆ’Ã‚Â© d'interface

1. Chaque correction de bug ajoute un test qui ÃƒÆ’Ã‚Â©choue avant la correction.
2. Les rÃƒÆ’Ã‚Â¨gles de domaine, calculs de marge, transitions de commande, permissions et dÃƒÆ’Ã‚Â©duplication sont couverts par des tests unitaires dÃƒÆ’Ã‚Â©terministes.
3. Les repositories, migrations, jobs et API critiques sont testÃƒÆ’Ã‚Â©s en intÃƒÆ’Ã‚Â©gration avec PostgreSQL et Redis ÃƒÆ’Ã‚Â©phÃƒÆ’Ã‚Â©mÃƒÆ’Ã‚Â¨res via Testcontainers.
4. Les parcours essentiels sont couverts par Playwright : connexion, crÃƒÆ’Ã‚Â©ation de produit ÃƒÆ’Ã‚Â  attributs dynamiques, fournisseur, prix, commande et gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©ration de publication.
5. Les tests ne dÃƒÆ’Ã‚Â©pendent ni de l'ordre, ni du rÃƒÆ’Ã‚Â©seau rÃƒÆ’Ã‚Â©el, ni de l'heure rÃƒÆ’Ã‚Â©elle. Utiliser des fakes pour les canaux externes et l'IA.
6. L'interface est mobile-first, utilisable au clavier, sÃƒÆ’Ã‚Â©mantique et testÃƒÆ’Ã‚Â©e pour les ÃƒÆ’Ã‚Â©tats de chargement, vide, erreur et succÃƒÆ’Ã‚Â¨s.
7. Les tests verts sont obligatoires ; un test ignorÃƒÆ’Ã‚Â© ou instable est un dÃƒÆ’Ã‚Â©faut ÃƒÆ’Ã‚Â  corriger, pas une condition de fusion.

---

## 10. Documentation, Git et revue

1. Les commentaires expliquent le **pourquoi**, pas l'ÃƒÆ’Ã‚Â©vidence. Aucun code mort ou bloc commentÃƒÆ’Ã‚Â© ; Git conserve l'historique.
2. Documenter les contrats publics, dÃƒÆ’Ã‚Â©cisions d'architecture, variables d'environnement, migrations non triviales et procÃƒÆ’Ã‚Â©dures opÃƒÆ’Ã‚Â©rationnelles.
3. Les `TODO` et `FIXME` renvoient ÃƒÆ’Ã‚Â  une issue. Aucun TODO non suivi dans une rÃƒÆ’Ã‚Â¨gle de sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â© ou de commerce.
4. Utiliser des commits et pull requests petits, cohÃƒÆ’Ã‚Â©rents et descriptifs. Ne pas mÃƒÆ’Ã‚Â©langer refactorisation et changement comportemental.
5. Ne jamais pousser directement sur `main`, contourner un hook ou fusionner un pipeline rouge.
6. Le relecteur vÃƒÆ’Ã‚Â©rifie : besoin rÃƒÆ’Ã‚Â©el, frontiÃƒÆ’Ã‚Â¨res de module, sÃƒÆ’Ã‚Â©curitÃƒÆ’Ã‚Â©, autorisations, donnÃƒÆ’Ã‚Â©es organisationnelles, tests, contrat API, observabilitÃƒÆ’Ã‚Â© et simplicitÃƒÆ’Ã‚Â©.
7. Les changements qui touchent l'authentification, les permissions, les prix, les commandes, les imports ou une intÃƒÆ’Ã‚Â©gration externe exigent une seconde revue.

---

## 11. Code gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â© par IA

1. L'IA peut accÃƒÆ’Ã‚Â©lÃƒÆ’Ã‚Â©rer le travail, mais ne dÃƒÆ’Ã‚Â©cide ni des rÃƒÆ’Ã‚Â¨gles mÃƒÆ’Ã‚Â©tier, ni des permissions, ni de l'architecture.
2. Lire, comprendre et tester chaque ligne gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â©e avant soumission ; vÃƒÆ’Ã‚Â©rifier les API et bibliothÃƒÆ’Ã‚Â¨ques contre leur documentation officielle.
3. Refuser tout code qui invente des APIs, contourne les validations, introduit `any`, avale des erreurs, logge des donnÃƒÆ’Ã‚Â©es sensibles ou complexifie sans besoin.
4. DÃƒÆ’Ã‚Â©couper les changements IA en diffs petits et rÃƒÆ’Ã‚Â©visables. Les opÃƒÆ’Ã‚Â©rations sur prix, commandes et autorisations reÃƒÆ’Ã‚Â§oivent des tests ÃƒÆ’Ã‚Â©crits ou relus attentivement par un humain.

---

## 12. Definition of Done et automatisation

### 12.1 Definition of Done

Un changement est terminÃƒÆ’Ã‚Â© seulement si :

- [ ] il rÃƒÆ’Ã‚Â©pond au besoin de la phase courante sans fonctionnalitÃƒÆ’Ã‚Â© spÃƒÆ’Ã‚Â©culative ;
- [ ] il respecte les frontiÃƒÆ’Ã‚Â¨res de module et les types stricts ;
- [ ] les entrÃƒÆ’Ã‚Â©es, permissions et contexte d'organisation sont contrÃƒÆ’Ã‚Â´lÃƒÆ’Ã‚Â©s ;
- [ ] les prix et quantitÃƒÆ’Ã‚Â©s respectent leurs unitÃƒÆ’Ã‚Â©s, rÃƒÆ’Ã‚Â¨gles d'arrondi et historique ;
- [ ] les mutations et intÃƒÆ’Ã‚Â©grations nÃƒÆ’Ã‚Â©cessaires sont transactionnelles ou idempotentes ;
- [ ] les tests pertinents existent et toute la suite est verte ;
- [ ] le contrat OpenAPI, les migrations et la documentation sont ÃƒÆ’Ã‚Â  jour ;
- [ ] les logs, mÃƒÆ’Ã‚Â©triques et erreurs sont sÃƒÆ’Ã‚Â»rs et exploitables ;
- [ ] un humain comprend et approuve chaque ligne, y compris celles gÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©rÃƒÆ’Ã‚Â©es par IA.

### 12.2 ContrÃƒÆ’Ã‚Â´les CI obligatoires

| ContrÃƒÆ’Ã‚Â´le | Outil ou pratique |
|---|---|
| Formatage | Prettier |
| Lint et style | Pint pour PHP, ESLint pour React/TypeScript |
| Analyse statique | Larastan/PHPStan et `tsc --noEmit` |
| Tests unitaires et intÃ©gration | Pest/PHPUnit, Vitest + Testcontainers |
| Parcours critiques | Playwright |
| Contrat API | GÃƒÆ’Ã‚Â©nÃƒÆ’Ã‚Â©ration OpenAPI et vÃƒÆ’Ã‚Â©rification du client |
| Migrations | Validation sur une base PostgreSQL vide et mise ÃƒÆ’Ã‚Â  niveau depuis la migration prÃƒÆ’Ã‚Â©cÃƒÆ’Ã‚Â©dente |
| DÃƒÆ’Ã‚Â©pendances et secrets | Audit des dÃƒÆ’Ã‚Â©pendances, scan de secrets et SAST |
| Livraison | Build Docker reproductible |

> En cas de doute, choisir l'option la plus simple, explicite et facile ÃƒÆ’Ã‚Â  tester. La qualitÃƒÆ’Ã‚Â© est une condition de livraison, pas une phase finale.
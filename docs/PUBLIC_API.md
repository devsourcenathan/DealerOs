# API publique DealerOS

> Cette API est en lecture seule et couvre uniquement le catalogue produits actif d'une organisation. Ce n'est pas un contrat OpenAPI complet — cette dette reste différée depuis la Phase 0 (`docs/PHASE_0_EXECUTION_PLAN.md` §6).

## Authentification

Chaque requête doit inclure l'en-tête `X-Api-Key` avec une clé générée depuis les paramètres de l'organisation (page Paramètres → API). La clé n'est affichée qu'une seule fois à sa création.

```
GET /api/public/v1/{organization_slug}/products
X-Api-Key: dos_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Une clé n'a accès qu'aux données de l'organisation pour laquelle elle a été créée. Les requêtes sont limitées à 60 par minute.

## Endpoints

### `GET /api/public/v1/{organization_slug}/products`

Liste paginée (50 par page) des produits actifs.

### `GET /api/public/v1/{organization_slug}/products/{product_slug}`

Détail d'un produit actif.

### Réponse (les deux endpoints)

```json
{
  "id": 1,
  "slug": "laptop-pro",
  "name": "Laptop Pro",
  "description": "...",
  "brand": "...",
  "sku": "LAP-001",
  "category": "Informatique",
  "selling_price_minor": 150000,
  "currency_code": "EUR",
  "attributes": { "ram": 16 }
}
```

`selling_price_minor` est un entier en unité mineure de la devise (voir `currency_code`) — jamais un flottant.

## Codes d'erreur

| Code | Signification |
|---|---|
| 401 | Clé API manquante ou invalide |
| 403 | Clé valide mais n'appartenant pas à l'organisation ciblée |
| 404 | Produit inexistant ou non actif |
| 429 | Trop de requêtes (limite : 60/minute) |

# DealerOS — Charte graphique

*V1 · Juillet 2026 — basée sur le design system Atelier, palette Forêt & Rouille*

---

## 1. Vision & principes

DealerOS centralise toute l'activité du revendeur — fournisseurs, catalogue, prix, clients, commandes, publications — dans une seule plateforme, à la place de WhatsApp, Excel et la calculatrice.

**Les trois piliers**
- **01 — Acquisition** : fournisseurs, catalogues, CSV/Excel, API, saisie manuelle → base unique.
- **02 — Intelligence** : normalisation, doublons, marges, recommandation fournisseur — l'avantage concurrentiel.
- **03 — Distribution** : une fiche produit alimente site, Facebook, Instagram, WhatsApp, TikTok, catalogue PDF.

**Principes de conception** : Mobile first · Multi-produits · Multi-fournisseurs · IA intégrée · Architecture modulaire · API first · Pensé pour le SaaS.

---

## 2. Logo & espacement

- **Monogramme** : lettre "D" en Playfair Display 700, sur carré arrondi (radius 16px pour les grands formats, 8–12px en petit format).
- **Zone de sécurité** : marge libre égale à la largeur du monogramme, sur tous les côtés.
- **Couleurs autorisées** : Ink 700 (fond foncé), Clay 700 (accent), inverse sur fond clair (Ink 700 sur Paper 50).
- **Taille minimale** : 32px.
- **À ne pas faire** : déformer, faire pivoter, recolorer hors palette.
- **Wordmark** : monogramme 44×44 + "DealerOS" en Playfair Display 24px, eyebrow "Reseller operations platform" en DM Sans uppercase.

---

## 3. Couleurs & tokens — palette Forêt & Rouille

### Primary — Forêt (`--ink-*`)
| Token | Hex |
|---|---|
| ink-900 | `#17261D` |
| ink-800 | `#21362A` |
| ink-700 (Primary) | `#2F4A3C` |
| ink-600 | `#3F6350` |
| ink-500 | `#4E7361` |
| ink-400 | `#7C9C8C` |
| ink-300 | `#A8C0B4` |
| ink-200 | `#CFDED6` |
| ink-100 | `#E7EFEA` |
| ink-50 | `#F3F7F5` |

### Accent — Rouille (`--clay-*`)
| Token | Hex |
|---|---|
| clay-900 | `#6E301B` |
| clay-800 | `#8C3F24` |
| clay-700 (Accent) | `#B5502F` |
| clay-600 | `#C4623F` |
| clay-500 | `#DE8F6D` |
| clay-400 | `#EAAB92` |
| clay-300 | `#F0BFAC` |
| clay-200 | `#F6D8CB` |
| clay-100 | `#FAE7DC` |
| clay-50 | `#FDF3EE` |

### Neutres — papier & texte (`--paper-*`)
| Token | Hex | Usage |
|---|---|---|
| paper-900 | `#1C1917` | Texte principal |
| paper-200 | `#E5E0D8` | Bordure discrète |
| paper-50 | `#F7F5EF` | Fond app |
| paper-0 | `#FFFFFF` | Surfaces cartes |

### Sémantiques
- Info `#2E6A9A` (bg `#DDEAF5`) · Success `#3D7A5E` (bg `#E3F0EA`) · Warning = Clay · Danger `#B94040` (bg `#F5DDDD`)

### Statuts commande
`pending` gris · `received` info bleu · `processing` rouille · `ready` vert · `delivered` forêt · `issue` rouge

---

## 4. Typographie

| Rôle | Police | Poids |
|---|---|---|
| Titres, hero, montants | Playfair Display | 400 / 700 |
| Corps, labels, boutons | DM Sans | 400 / 500 |
| Références, IDs, montants tabulaires | JetBrains Mono | 400 |

Échelle : 12 / 14 / 16 / 20 / 24 / 32 / 40 / 48 / 64px — line-height 1.5 (corps), 1.2 (titres).

---

## 5. Iconographie

Style Lucide, outline, stroke 1.5px, viewBox 24×24. Tailles : 16px (UI dense), 20px (actions), 24px (navigation).
Set DealerOS : `package`, `store`, `truck`, `wallet`, `users`, `layout-dashboard`, `settings`, `search`, `filter`, `bell`, `coins`, `receipt`, `sparkles`, `globe`, `check-circle`, `alert-triangle`.
Pas d'emoji en UI produit.

---

## 6. Composants UI

- **Boutons** : `primary` (Forêt), `accent` (Rouille — CTA critique), `secondary` (outline), `ghost`, `danger`.
- **Statuts commande** : En attente · Confirmée · Préparation · Expédiée · Livrée · Annulée (StatusTag, couleur + libellé).
- **Badges/Tags** : catégories produit, fournisseur vérifié.
- **Cartes** : fond blanc, bordure 1px `--border-subtle`, radius 8px, ombre `--shadow-sm` — toujours bordure + ombre ensemble.

---

## 7. Ton de voix

Expert, précis, chaleureux — jamais familier. Montants en XAF avec espace insécable, dates/heures au format FR.

| À faire | À éviter |
|---|---|
| « Marge estimée 18 % sur ce fournisseur. » | « Ça devrait bien marcher ! » |
| « Commande #A-1042 confirmée · préparation sous 24 h. » | « Ta commande arrive bientôt 🚀 » |
| « Encaisser 12 400 XAF » | « PAIEMENT !!! » |
| « Supprimer le fournisseur « Sino Import » ? Ses produits liés seront désassociés. » | « Es-tu sûr ? » |

**EN** : Expert, precise, warm — never casual. State facts ("Ready for pickup at 5:30 PM"), never vague reassurance. No emoji in product UI.

---

## 8. Application — exemples

**Tableau de bord** : KPI Cards — Chiffre d'affaires, Marge moyenne, Commandes (valeur + delta + hint).

**Fiche produit** :
- Nom, référence (mono)
- Statut stock (StatusTag)
- Fournisseur
- Prix fournisseur / Prix de vente
- Marge (valeur + %)

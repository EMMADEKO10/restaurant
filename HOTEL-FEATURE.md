# Restaurant–Hôtel: Gestion des 18 chambres

## Objectif
Proposer une interface moderne, responsive et offline-friendly pour gérer 18 chambres (1–18), réparties en 3 couloirs (6 chambres par couloir), avec trois états clairs:
- Libre (available)
- Réservée (reserved)
- Occupée (occupied)

## Parcours utilisateur
- Vue d’ensemble sous `\hotel` avec un header et filtres de statut.
- Grilles par couloir (1, 2, 3), 6 cartes de chambre par ligne sur grand écran, adaptatif sur mobile (2–3 colonnes).
- Clic sur une chambre → ouvre un panneau/modal d’action pour:
  - Réserver (saisir nom + note)
  - Check-in (occuper)
  - Libérer (retour à Libre)

## Statuts et codes visuels
- Libre: badge vert “Libre” (fond pale vert), carte claire.
- Réservée: badge ambre “Réservée” (fond pale ambre), carte soft amber.
- Occupée: badge rouge “Occupée” (fond pale rouge), carte soft red.
- Top bar de filtres: compteurs par statut + bouton “Tout”.

## UX / UI
- Responsive: mobile-first, grilles adaptatives, bouton d’action large sur mobile.
- Focus & accessibilité: focus-ring visibles, textes contrastés, tailles lisibles.
- Feedback: transitions douces, confirmations visuelles immédiates.
- Saisie guidée: placeholder ‘Nom et prénom’, note optionnelle.

## Offline-first (MVP)
- Persistance locale via `localStorage` (`hotel:rooms`) pour conserver les statuts.
- Préparation à l’intégration OfflineStorage/IndexedDB (future itération) pour multi-device et sync serveur.

## Structure technique
- Page: `app/hotel/page.tsx`
- Types: `Room`, `RoomStatus` (available | reserved | occupied)
- Etat: `rooms` (18 objets), `filter`, `selectedRoom`.
- Persistance: `loadRooms()` et `saveRooms()` encapsulent `localStorage`.
- UI: 
  - `StatusPill` (filtres + compteurs)
  - `RoomCard` (carte de chambre, statut, nom client)
  - `ReservationModal` (réserver / check-in / libérer)

## Flots d’actions
- Réserver: `status = reserved`, stocke `guestName`, `note`.
- Check-in: `status = occupied`, conserve `guestName` si présent.
- Libérer: `status = available`, efface `guestName`/`note`.

## Améliorations futures
- Intégration OfflineStorage (IndexedDB) + synchronisation serveur (Firebase).
- Historique de réservations / séjours, tarifs, durée, facturation.
- Recherche client, multi-occupants, notes structurées.
- Notifications (PWA), rappels d’arrivée / départ, export rapports.
- Rôles & permissions (réception, admin).

## Navigation
- Accès direct: `/hotel` (ajouter un lien dans votre header si besoin).

## Tests
- Mobile (375px), tablette, desktop.
- Mode sombre.
- Hors-ligne (DevTools → Network Offline): états conservés après reload.

---
Ce module offre une base propre et opérationnelle. Il est pensé pour évoluer vers une vraie synchronisation offline-first sans refonte du design.

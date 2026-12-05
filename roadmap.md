# Roadmap — Circuit Élite Billard

- [x] Page Profil Joueur détaillée (`/joueurs/$playerId` : en-tête complet, barre Grande Finale, tableau 7 grades, catalogue des 24 badges en 4 sections)
- [ ] Activer Lovable Cloud et créer les 4 tables PostgreSQL officielles (`players` avec séquence `#1001+`, `tournaments`, `tournament_registrations`, `matches`) avec RLS et accès admin sécurisé
- [ ] Connecter Classement, recherche rapide et Profil Joueur aux vraies données Lovable Cloud (en remplaçant les joueurs fictifs)
- [ ] Construire la section « Gestion des Joueurs » dans l'onglet Admin (`/admin`) : ajout avec calibre initial pré-rempli + confirmation `#100X`, et modification MMR/grade par recherche `#100X` ou nom
- [ ] Calcul transactionnel MMR, promotions et 24 badges au statut Terminé, avec remboursement exact à l’annulation
- [ ] En Direct : scores Realtime, déverrouillage par numéro, +/-1 et confirmation finale
- [ ] Tournois : création, inscriptions contrôlées, liste d’attente, paiements et bourses
- [ ] Tableau double élimination, handicaps, avancement et contrôle Admin
- [ ] Page Règlements et sécurité des actions publiques / Admin
- [ ] Vérifier tests unitaires, build et parcours complet en navigateur
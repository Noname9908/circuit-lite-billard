# Roadmap — Circuit Élite Billard

- [x] Page Profil Joueur détaillée (`/joueurs/$playerId` : en-tête complet, barre Grande Finale, tableau 7 grades, catalogue des 24 badges en 4 sections)
- [ ] Activer Lovable Cloud et créer les 4 tables PostgreSQL officielles (`players` avec séquence `#1001+`, `tournaments`, `tournament_registrations`, `matches`) avec RLS et accès admin sécurisé
- [ ] Connecter Classement, recherche rapide et Profil Joueur aux vraies données Lovable Cloud (en remplaçant les joueurs fictifs)
- [ ] Construire la section « Gestion des Joueurs » dans l'onglet Admin (`/admin`) : ajout avec calibre initial pré-rempli + confirmation `#100X`, et modification MMR/grade par recherche `#100X` ou nom
- [ ] Vérifier tests unitaires, build et parcours complet en navigateur
-- =====================================================================
-- IG DIGITAL — Schéma PostgreSQL
-- =====================================================================
-- Construit à partir :
--   1) du code source réel du frontend (src/app/context/AppContext.tsx),
--      qui fait foi sur les champs, statuts et flux exacts de l'appli ;
--   2) des 3 diagrammes de classes fournis (Passation, Organisations
--      Syndicales, Mission d'inspection).
--
-- Quelques écarts assumés par rapport aux diagrammes, pour coller
-- exactement à ce que l'appli fait vraiment aujourd'hui (voir le
-- message de récap pour le détail) :
--   - Un seul compte "générique" par rôle existe côté login (ig@,
--     inspecteur@, structure@, syndicat@, dircab@) : pas de sous-classes
--     Utilisateur -> InspecteurGeneral/Inspecteur/DirecteurDeCabinet en
--     tables séparées. Le rôle est un simple ENUM sur `utilisateurs`.
--     `inspecteurs`, `structures`, `syndicats` restent des référentiels
--     (annuaires) avec un lien optionnel vers un compte utilisateur,
--     prêts pour le jour où chaque inspecteur aura son propre login.
--   - Responsable Entrant / Responsable Sortant ne sont pas des comptes
--     utilisateurs dans l'appli (pas de connexion, pas de signature
--     numérique de leur part) : ce sont de simples champs texte sur la
--     passation (nom + fonction), et c'est l'IG qui téléverse/signe le
--     PV final en leur nom, conformément au flux validé.
--   - Toute paire (nom de fichier + contenu) est centralisée dans une
--     table générique `fichiers`, référencée par clé étrangère partout
--     où l'appli stocke un upload (saisine, documents de préparation,
--     rapports, PV, avis, photos...). Idem pour les signatures avec une
--     table `signatures`. Ça évite de dupliquer des colonnes fichier
--     dans dix tables, et ça permettra de brancher un vrai stockage
--     objet (S3/MinIO) plus tard sans tout casser.
--   - Les statuts (ENUM) reprennent VERBATIM les chaînes utilisées par
--     le frontend (accents compris) pour qu'aucune couche de mapping
--     ne soit nécessaire entre le frontend et l'API dans un premier
--     temps.
-- =====================================================================

-- Aligne le fuseau horaire par défaut de la base sur UTC (celui utilisé par Laravel,
-- config app.timezone). Sans ça, un serveur PostgreSQL dont le fuseau système diffère
-- d'UTC (ex: Europe/Paris) décale silencieusement de 1h ou 2h les timestamps stockés
-- via now() par rapport à ceux renvoyés en mémoire dans la même requête HTTP.
-- Adapter le nom "ig_digital" si votre base porte un autre nom.
ALTER DATABASE ig_digital SET timezone TO 'UTC';

BEGIN;

-- =====================================================================
-- 0. TYPES ÉNUMÉRÉS
-- =====================================================================

CREATE TYPE role_utilisateur AS ENUM ('ig', 'inspector', 'structure', 'syndicat', 'dircab', 'prefet');

CREATE TYPE statut_mission AS ENUM (
  'Créée', 'En préparation', 'Sur le terrain', 'Rapport en attente', 'Validée', 'Archivée'
);

CREATE TYPE statut_rapport AS ENUM (
  'brouillon', 'soumis', 'corrections_demandees', 'envoye_structure'
);

CREATE TYPE statut_inspecteur AS ENUM ('Disponible', 'En mission', 'En congé');

CREATE TYPE statut_structure AS ENUM (
  'Jamais inspectée', 'Inspection en cours', 'Inspectée', 'À planifier'
);

CREATE TYPE statut_demande_audience AS ENUM (
  'Reçue', 'Attribuée', 'Planifiée', 'En cours', 'Traitée'
);

CREATE TYPE mode_traitement_demande AS ENUM ('ig', 'designe');

CREATE TYPE statut_compte_rendu AS ENUM ('brouillon', 'soumis_ig', 'signe_transmis');

CREATE TYPE statut_passation AS ENUM (
  'En cours', 'Traitée', 'Programmée', 'Réalisée', 'Archivée'
);

CREATE TYPE statut_pv AS ENUM ('brouillon', 'soumis_ig', 'signe_ig', 'transmis');

CREATE TYPE statut_presence AS ENUM ('present', 'absent', 'represente');

-- =====================================================================
-- 1. UTILISATEURS & RÉFÉRENTIELS PARTAGÉS
-- =====================================================================

CREATE TABLE utilisateurs (
  id              BIGSERIAL PRIMARY KEY,
  nom             VARCHAR(150) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe    VARCHAR(255) NOT NULL,      -- hash (bcrypt/argon2), jamais en clair
  telephone       VARCHAR(30),
  role            role_utilisateur NOT NULL,
  actif           BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE utilisateurs IS 'Comptes de connexion, un par rôle applicatif (ig, inspector, structure, syndicat, dircab).';

CREATE TABLE inspecteurs (
  id              BIGSERIAL PRIMARY KEY,
  utilisateur_id  BIGINT REFERENCES utilisateurs(id) ON DELETE SET NULL,
  initiales       VARCHAR(5) NOT NULL,
  nom             VARCHAR(150) NOT NULL,
  grade           VARCHAR(100),
  specialite      VARCHAR(150),
  statut          statut_inspecteur NOT NULL DEFAULT 'Disponible',
  region          VARCHAR(100),
  nb_missions     INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE inspecteurs IS 'Annuaire des inspecteurs, utilisé pour la désignation (Org. Syndicales et Passation de service).';

CREATE TABLE structures (
  id                  BIGSERIAL PRIMARY KEY,
  utilisateur_id      BIGINT REFERENCES utilisateurs(id) ON DELETE SET NULL,
  nom                 VARCHAR(200) NOT NULL,
  type                VARCHAR(100),
  responsable         VARCHAR(150),
  region              VARCHAR(100),
  derniere_inspection DATE,
  prochaine_inspection DATE,
  statut              statut_structure NOT NULL DEFAULT 'Jamais inspectée',
  alerte              BOOLEAN NOT NULL DEFAULT false,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE structures IS 'Structures contrôlées (annuaire) — cible des missions d''inspection.';

CREATE TABLE prefets (
  id            BIGSERIAL PRIMARY KEY,
  structure_id  BIGINT NOT NULL UNIQUE REFERENCES structures(id),
  nom           VARCHAR(150) NOT NULL,
  fonction      VARCHAR(100) NOT NULL DEFAULT 'Préfet',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE prefets IS 'Un préfet par DR (structure) — sélectionné automatiquement quand l''IG choisit la structure dans la planification.';

CREATE TABLE syndicats (
  id                BIGSERIAL PRIMARY KEY,
  nom               VARCHAR(150) NOT NULL UNIQUE,
  secteur_activite  VARCHAR(150),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE syndicats IS 'Organisations syndicales connues (ex : SYNTHER-CI, UGTCI...).';

CREATE TABLE fichiers (
  id              BIGSERIAL PRIMARY KEY,
  nom_fichier     VARCHAR(255) NOT NULL,
  type_mime       VARCHAR(100),
  taille_octets   INTEGER,
  contenu_base64  TEXT,                       -- provisoire : à remplacer par `url` le jour où un stockage objet (S3/MinIO) est branché
  televerse_par   BIGINT REFERENCES utilisateurs(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE fichiers IS 'Table générique pour tout fichier téléversé dans l''application (saisines, rapports, PV, photos, avis...).';

CREATE TABLE signatures (
  id                BIGSERIAL PRIMARY KEY,
  fichier_id        BIGINT NOT NULL REFERENCES fichiers(id) ON DELETE RESTRICT,
  signataire_id     BIGINT REFERENCES utilisateurs(id) ON DELETE SET NULL,
  role_signataire   role_utilisateur,
  signe_le          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE signatures IS 'Signature (manuscrite dessinée ou image téléversée) apposée sur un document.';

-- =====================================================================
-- 2. MODULE 1 — MISSION D'INSPECTION ET DE CONTRÔLE
-- =====================================================================

CREATE TABLE missions (
  id                      BIGSERIAL PRIMARY KEY,
  ref                     VARCHAR(30) NOT NULL UNIQUE,      -- ex: MSN-2026-008
  structure_id            BIGINT REFERENCES structures(id),         -- nullable : la structure est choisie après coup (voir MissionPlan)
  intitule                VARCHAR(255),                     -- saisi à l'étape Déclenchement
  type                    VARCHAR(50) NOT NULL,             -- Inspection / Contrôle / Audit
  origine                 VARCHAR(100),                     -- Instruction Cabinet / Auto-saisine / Saisine tiers
  caractere               VARCHAR(50),                      -- Programmé / Inopiné
  priorite                VARCHAR(50),                      -- Haute / Normale / Basse
  objectifs               TEXT,
  equipe_libelle          VARCHAR(255),                     -- libellé dénormalisé, régénéré à chaque changement de mission_inspecteurs/chef_mission_id
  chef_mission_id         BIGINT REFERENCES inspecteurs(id),        -- chef de mission parmi les inspecteurs assignés (mission_inspecteurs)
  statut                  statut_mission NOT NULL DEFAULT 'Créée',
  date_debut              DATE,
  date_fin                DATE,
  progression             SMALLINT NOT NULL DEFAULT 0 CHECK (progression BETWEEN 0 AND 100),
  structure_adresse       TEXT,
  structure_responsable   VARCHAR(150),
  structure_date_visite   DATE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE mission_inspecteurs (
  mission_id      BIGINT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  inspecteur_id   BIGINT NOT NULL REFERENCES inspecteurs(id),
  PRIMARY KEY (mission_id, inspecteur_id)
);
COMMENT ON TABLE mission_inspecteurs IS 'Équipe assignée à la mission. Source de vérité pour le statut "En mission" dynamique des inspecteurs (voir Inspecteur::statutDynamique).';

CREATE TABLE mission_courriers (
  id                    BIGSERIAL PRIMARY KEY,
  mission_id            BIGINT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  destinataire          VARCHAR(150),
  type_mission          VARCHAR(50),
  date_visite_prevue    VARCHAR(100),      -- texte libre pré-formaté (ex: "13 août 2026", "À définir"), pas une vraie date
  reference_instruction VARCHAR(100),
  nb_inspecteurs        SMALLINT,
  delai_jours           SMALLINT,
  date_limite           VARCHAR(100),      -- idem : texte libre calculé côté frontend, pas une vraie date
  documents_demandes    JSONB NOT NULL DEFAULT '[]'::jsonb,        -- [{ "label": "..." }, ...]
  signature_id          BIGINT REFERENCES signatures(id),
  envoye_le             TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE mission_courriers IS 'Courrier de notification envoyé à la structure, avec signature de l''IG (dessinée ou téléversée).';

CREATE TABLE mission_soumissions (
  id            BIGSERIAL PRIMARY KEY,
  mission_id    BIGINT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  envoye_le     TIMESTAMPTZ NOT NULL DEFAULT now(),
  transmis      BOOLEAN NOT NULL DEFAULT false,
  transmis_le   TIMESTAMPTZ
);
COMMENT ON TABLE mission_soumissions IS 'Lot de documents envoyés par la structure en réponse au courrier de notification.';

CREATE TABLE mission_soumission_fichiers (
  id              BIGSERIAL PRIMARY KEY,
  soumission_id   BIGINT NOT NULL REFERENCES mission_soumissions(id) ON DELETE CASCADE,
  label           VARCHAR(150),
  fichier_id      BIGINT NOT NULL REFERENCES fichiers(id)
);

CREATE TABLE mission_photos_terrain (
  id            BIGSERIAL PRIMARY KEY,
  mission_id    BIGINT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  fichier_id    BIGINT NOT NULL REFERENCES fichiers(id),
  legende       VARCHAR(255),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE mission_notes_terrain (
  id            BIGSERIAL PRIMARY KEY,
  mission_id    BIGINT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  texte         TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE mission_rapports (
  id                  BIGSERIAL PRIMARY KEY,
  mission_id          BIGINT NOT NULL UNIQUE REFERENCES missions(id) ON DELETE CASCADE,
  contenu             TEXT,
  fichier_id          BIGINT REFERENCES fichiers(id),
  statut              statut_rapport NOT NULL DEFAULT 'brouillon',
  note_correction     TEXT,
  signature_id        BIGINT REFERENCES signatures(id),
  submitted_at        TIMESTAMPTZ,
  envoye_structure_le TIMESTAMPTZ,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE mission_rapports IS 'Rapport de mission rédigé par l''inspecteur, validé/signé par l''IG puis envoyé à la structure.';

CREATE TABLE structure_avis (
  id            BIGSERIAL PRIMARY KEY,
  mission_id    BIGINT NOT NULL UNIQUE REFERENCES missions(id) ON DELETE CASCADE,
  fichier_id    BIGINT NOT NULL REFERENCES fichiers(id),
  televerse_le  TIMESTAMPTZ NOT NULL DEFAULT now(),
  envoye_le     TIMESTAMPTZ,
  archive       BOOLEAN NOT NULL DEFAULT false,
  archive_le    TIMESTAMPTZ
);
COMMENT ON TABLE structure_avis IS 'Avis de la structure en retour du rapport de mission envoyé.';

CREATE TABLE mission_prefet_avis (
  id                BIGSERIAL PRIMARY KEY,
  mission_id        BIGINT NOT NULL UNIQUE REFERENCES missions(id) ON DELETE CASCADE,
  prefet_id         BIGINT REFERENCES prefets(id),
  notifie_le        TIMESTAMPTZ,
  fichier_avis_id   BIGINT REFERENCES fichiers(id),
  avis_envoye_le    TIMESTAMPTZ
);
COMMENT ON TABLE mission_prefet_avis IS 'Information transmise au préfet de la DR concernée à l''étape de planification, et avis qu''il retourne en retour. Purement informatif : n''impacte jamais le statut/la progression de la mission.';

-- =====================================================================
-- 3. MODULE 2 — ORGANISATIONS SYNDICALES
-- =====================================================================

CREATE TABLE demandes_audience (
  id                      BIGSERIAL PRIMARY KEY,
  ref                     VARCHAR(30) NOT NULL UNIQUE,      -- ex: DA-2026-007
  syndicat_id             BIGINT NOT NULL REFERENCES syndicats(id),
  date_demande            VARCHAR(100) NOT NULL,   -- texte libre pré-formaté côté frontend (ex: "13 août 2026"), pas une vraie date
  objet                   TEXT NOT NULL,
  statut                  statut_demande_audience NOT NULL DEFAULT 'Reçue',
  inspecteurs_libelle     VARCHAR(255),                     -- ex: "Insp. K. / Insp. D."
  accuse_reception_auto   BOOLEAN NOT NULL DEFAULT false,
  fichier_demande_id      BIGINT REFERENCES fichiers(id),
  service                 VARCHAR(150),
  commentaire_attribution TEXT,
  attribue_le             TIMESTAMPTZ,
  mode                    mode_traitement_demande,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE demande_inspecteurs (
  demande_id      BIGINT NOT NULL REFERENCES demandes_audience(id) ON DELETE CASCADE,
  inspecteur_id   BIGINT NOT NULL REFERENCES inspecteurs(id),
  PRIMARY KEY (demande_id, inspecteur_id)
);
COMMENT ON TABLE demande_inspecteurs IS 'Inspecteurs désignés quand demandes_audience.mode = ''designe'' (minimum 2 imposé côté application).';

CREATE TABLE org_planifications (
  id              BIGSERIAL PRIMARY KEY,
  demande_id      BIGINT NOT NULL UNIQUE REFERENCES demandes_audience(id) ON DELETE CASCADE,
  date_reunion    DATE,
  heure           TIME,
  salle           VARCHAR(150),
  ordre_du_jour   TEXT
);

CREATE TABLE org_rencontres (
  id                    BIGSERIAL PRIMARY KEY,
  demande_id            BIGINT NOT NULL UNIQUE REFERENCES demandes_audience(id) ON DELETE CASCADE,
  engagements           JSONB NOT NULL DEFAULT '[]'::jsonb,        -- [{id,label,responsable,echeance,statut}, ...]
  ig_present            BOOLEAN NOT NULL DEFAULT false,
  inspecteurs_presents  JSONB NOT NULL DEFAULT '[]'::jsonb,
  syndicat_presents     JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes                 TEXT,
  cloture_le            TIMESTAMPTZ
);

CREATE TABLE org_rencontre_photos (
  id            BIGSERIAL PRIMARY KEY,
  demande_id    BIGINT NOT NULL REFERENCES demandes_audience(id) ON DELETE CASCADE,
  fichier_id    BIGINT NOT NULL REFERENCES fichiers(id),
  legende       VARCHAR(255),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE org_comptes_rendus (
  id            BIGSERIAL PRIMARY KEY,
  demande_id    BIGINT NOT NULL UNIQUE REFERENCES demandes_audience(id) ON DELETE CASCADE,
  contenu       TEXT,
  fichier_id    BIGINT REFERENCES fichiers(id),
  statut        statut_compte_rendu NOT NULL DEFAULT 'brouillon',
  signature_id  BIGINT REFERENCES signatures(id),
  submitted_at  TIMESTAMPTZ,
  transmis_le   TIMESTAMPTZ,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================================
-- 4. MODULE 3 — PASSATION DE SERVICE
-- =====================================================================

CREATE TABLE passations (
  id                  BIGSERIAL PRIMARY KEY,
  ref                 VARCHAR(30) NOT NULL UNIQUE,          -- ex: PC-2026-134
  sortant_nom         VARCHAR(150) NOT NULL,
  sortant_fonction    VARCHAR(150),
  entrant_nom         VARCHAR(150) NOT NULL,
  entrant_fonction    VARCHAR(150),
  date_saisine        DATE NOT NULL DEFAULT CURRENT_DATE,
  statut              statut_passation NOT NULL DEFAULT 'En cours',
  alerte              BOOLEAN NOT NULL DEFAULT false,
  motif               VARCHAR(100),
  objet               TEXT,
  fichier_saisine_id  BIGINT REFERENCES fichiers(id),
  date_souhaitee      DATE,
  observations_ig     TEXT,
  traitee_le          TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE passations IS 'Dossier de passation de service, initié par la saisine du Directeur de Cabinet.';

CREATE TABLE passation_inspecteurs (
  passation_id    BIGINT NOT NULL REFERENCES passations(id) ON DELETE CASCADE,
  inspecteur_id   BIGINT NOT NULL REFERENCES inspecteurs(id),
  PRIMARY KEY (passation_id, inspecteur_id)
);

CREATE TABLE passation_preparations (
  id            BIGSERIAL PRIMARY KEY,
  passation_id  BIGINT NOT NULL UNIQUE REFERENCES passations(id) ON DELETE CASCADE,
  complete_le   TIMESTAMPTZ
);
COMMENT ON TABLE passation_preparations IS 'Documents de préparation téléversés directement par l''IG (pas de retour au Directeur de Cabinet).';

CREATE TABLE passation_preparation_fichiers (
  id              BIGSERIAL PRIMARY KEY,
  preparation_id  BIGINT NOT NULL REFERENCES passation_preparations(id) ON DELETE CASCADE,
  fichier_id      BIGINT NOT NULL REFERENCES fichiers(id)
);

CREATE TABLE passation_programmations (
  id                BIGSERIAL PRIMARY KEY,
  passation_id      BIGINT NOT NULL UNIQUE REFERENCES passations(id) ON DELETE CASCADE,
  date_passation    DATE,
  heure             TIME,
  lieu              VARCHAR(255),
  note_envoyee_le   TIMESTAMPTZ
);

CREATE TABLE passation_realisations (
  id            BIGSERIAL PRIMARY KEY,
  passation_id  BIGINT NOT NULL UNIQUE REFERENCES passations(id) ON DELETE CASCADE,
  participants  JSONB NOT NULL DEFAULT '[]'::jsonb,   -- [{id,role,nom,status}, ...]
  etapes        JSONB NOT NULL DEFAULT '[]'::jsonb,   -- [{id,label,done}, ...]
  notes         TEXT,
  cloture_le    TIMESTAMPTZ
);
COMMENT ON TABLE passation_realisations IS 'Conduite de la passation par l''inspecteur en charge : présences, étapes, notes.';

CREATE TABLE passation_pieces_jointes (
  id            BIGSERIAL PRIMARY KEY,
  passation_id  BIGINT NOT NULL REFERENCES passations(id) ON DELETE CASCADE,
  fichier_id    BIGINT NOT NULL REFERENCES fichiers(id),
  legende       VARCHAR(255),
  est_photo     BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE passation_pv (
  id                BIGSERIAL PRIMARY KEY,
  passation_id      BIGINT NOT NULL UNIQUE REFERENCES passations(id) ON DELETE CASCADE,
  contenu           TEXT,                                  -- PV rédigé par l'inspecteur
  fichier_id        BIGINT REFERENCES fichiers(id),         -- ... ou PV déjà rédigé téléversé
  statut            statut_pv NOT NULL DEFAULT 'brouillon',
  submitted_at      TIMESTAMPTZ,
  fichier_final_id  BIGINT REFERENCES fichiers(id),         -- nouveau PV téléversé par l'IG
  signature_id      BIGINT REFERENCES signatures(id),       -- signature de l'IG (dessinée ou téléversée)
  signe_le          TIMESTAMPTZ,
  transmis_le       TIMESTAMPTZ
);
COMMENT ON TABLE passation_pv IS 'Procès-verbal : rédigé par l''inspecteur, puis remplacé/signé par l''IG, puis transmis à la hiérarchie (la passation passe alors en Archivée).';

-- =====================================================================
-- 5. NOTIFICATIONS (transverse aux 3 modules)
-- =====================================================================

CREATE TABLE notifications (
  id                  BIGSERIAL PRIMARY KEY,
  destinataire_role   role_utilisateur NOT NULL,
  destinataire_id     BIGINT REFERENCES utilisateurs(id) ON DELETE CASCADE,
  message             TEXT NOT NULL,
  mission_id          BIGINT REFERENCES missions(id) ON DELETE CASCADE,
  demande_id          BIGINT REFERENCES demandes_audience(id) ON DELETE CASCADE,
  passation_id        BIGINT REFERENCES passations(id) ON DELETE CASCADE,
  lue                 BOOLEAN NOT NULL DEFAULT false,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE notifications IS 'Cloche de notification. Un seul des 3 champs mission_id/demande_id/passation_id est renseigné selon le module concerné.';

CREATE TABLE modeles_documents (
  id              BIGSERIAL PRIMARY KEY,
  nom             VARCHAR(255) NOT NULL,
  categorie       VARCHAR(100) NOT NULL,
  fichier_id      BIGINT REFERENCES fichiers(id) ON DELETE SET NULL,
  cree_par        BIGINT REFERENCES utilisateurs(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE modeles_documents IS 'Bibliothèque de modèles de documents (Paramètres > Modèles de documents) — nom + catégorie + fichier téléversé.';

CREATE TABLE preferences_notifications (
  utilisateur_id      BIGINT PRIMARY KEY REFERENCES utilisateurs(id) ON DELETE CASCADE,
  nouvelle_mission    BOOLEAN NOT NULL DEFAULT true,
  rapport_valider     BOOLEAN NOT NULL DEFAULT true,
  passation           BOOLEAN NOT NULL DEFAULT true,
  dialogue            BOOLEAN NOT NULL DEFAULT false,
  rappel_echeance     BOOLEAN NOT NULL DEFAULT true,
  recap_hebdo         BOOLEAN NOT NULL DEFAULT false,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE preferences_notifications IS 'Préférences de notification par utilisateur (Paramètres > Notifications) — une ligne par utilisateur, créée à la première consultation/modification.';

-- =====================================================================
-- 6. INDEX
-- =====================================================================

CREATE INDEX idx_inspecteurs_utilisateur      ON inspecteurs(utilisateur_id);
CREATE INDEX idx_structures_utilisateur       ON structures(utilisateur_id);

CREATE INDEX idx_missions_structure           ON missions(structure_id);
CREATE INDEX idx_missions_statut              ON missions(statut);
CREATE INDEX idx_mission_courriers_mission    ON mission_courriers(mission_id);
CREATE INDEX idx_mission_soumissions_mission  ON mission_soumissions(mission_id);
CREATE INDEX idx_mission_photos_mission       ON mission_photos_terrain(mission_id);
CREATE INDEX idx_mission_notes_mission        ON mission_notes_terrain(mission_id);

CREATE INDEX idx_demandes_syndicat            ON demandes_audience(syndicat_id);
CREATE INDEX idx_demandes_statut              ON demandes_audience(statut);
CREATE INDEX idx_demande_inspecteurs_insp     ON demande_inspecteurs(inspecteur_id);
CREATE INDEX idx_org_rencontre_photos_demande ON org_rencontre_photos(demande_id);

CREATE INDEX idx_passations_statut            ON passations(statut);
CREATE INDEX idx_passation_inspecteurs_insp   ON passation_inspecteurs(inspecteur_id);
CREATE INDEX idx_passation_pieces_passation   ON passation_pieces_jointes(passation_id);

CREATE INDEX idx_notifications_destinataire   ON notifications(destinataire_role, lue);
CREATE INDEX idx_notifications_mission        ON notifications(mission_id);
CREATE INDEX idx_notifications_demande        ON notifications(demande_id);
CREATE INDEX idx_notifications_passation      ON notifications(passation_id);

-- =====================================================================
-- 7. DONNÉES DE RÉFÉRENCE (comptes + annuaire inspecteurs, comme le mock)
-- =====================================================================

-- Mots de passe à remplacer par de vrais hash bcrypt/argon2 côté backend
-- avant mise en production — ceci sert juste à démarrer les tests.
INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES
  ('Inspecteur Général',   'ig@gouv.ci',         '__A_HASHER__', 'ig'),
  ('Inspecteur',           'inspecteur@gouv.ci', '__A_HASHER__', 'inspector'),
  ('Structure contrôlée',  'structure@gouv.ci',  '__A_HASHER__', 'structure'),
  ('Organisation syndicale','syndicat@gouv.ci',  '__A_HASHER__', 'syndicat'),
  ('Directeur de Cabinet', 'dircab@gouv.ci',     '__A_HASHER__', 'dircab'),
  ('Préfet',               'prefet@gouv.ci',     '__A_HASHER__', 'prefet');

INSERT INTO inspecteurs (initiales, nom, grade, specialite, statut, region, nb_missions) VALUES
  ('KB', 'Insp. K. Bassirou', 'Inspecteur Principal', 'Finances publiques', 'Disponible', 'Abidjan',      14),
  ('DA', 'Insp. D. Aminata',  'Inspecteure',           'Ressources humaines','En mission',  'Bouaké',       9),
  ('MT', 'Insp. M. Traoré',   'Inspecteur Principal', 'Marchés publics',   'Disponible', 'Korhogo',      17),
  ('SC', 'Insp. S. Coulibaly','Inspecteur',            'Éducation',         'En congé',   'Yamoussoukro',  6),
  ('FO', 'Insp. F. Ouattara', 'Inspecteur Principal', 'Santé publique',    'En mission', 'Abidjan',      11),
  ('AB', 'Insp. A. Bamba',    'Inspecteure',           'Finances publiques','Disponible', 'San-Pédro',     8);

-- Référentiel officiel des Directions Régionales du MFPMA (liste DR MFPMA), utilisé
-- comme structures cibles pour les missions d'inspection.
INSERT INTO structures (nom, type, responsable, statut, alerte) VALUES
  ('DR FP Abidjan Centre', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Abidjan Nord', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Abidjan Sud', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Agneby Tiassa', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Bafing', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Bagoue', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Belier', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Bere', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Bounkani', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Cavally', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP District De Yakro', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Folon', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Gbeke', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Gbokle', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Goh', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Gontougo', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Grands Ponts', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Guemon', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Hambol', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Haut Sassandra', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Iffou', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Indenie Djuablin', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Kabadougou', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP La Me', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Loh Djiboua', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Marahoue', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Moronou', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Nawa', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP N''Zi', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Poro', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP San Pedro', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Sanwi', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Tchologo', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Tonkpi', 'Direction régionale', 'À désigner', 'Jamais inspectée', false),
  ('DR FP Worodougou', 'Direction régionale', 'À désigner', 'Jamais inspectée', false);

-- Un préfet par DR (structure) — chaque DR a un préfet correspondant.
INSERT INTO prefets (structure_id, nom, fonction)
SELECT id, 'Préfet de ' || regexp_replace(nom, '^DR FP ', ''), 'Préfet'
FROM structures;

COMMIT;

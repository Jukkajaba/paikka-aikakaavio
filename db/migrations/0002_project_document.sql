-- 0002_project_document: projektin tallennus palvelimelle dokumenttina (pilotti).
--
-- Miksi dokumentti eikä taulut: prototyyppi tuottaa koko projektin yhtenä JSON-tilana. Pilotissa tila tallennetaan
-- sellaisenaan JSONB-sarakkeeseen, ja tarkka taulumalli (0001: task, dependency jne.) otetaan käyttöön pilotin jälkeen.
-- Tilan muoto on silti merkitty (schema_version), jotta vanhat tallennukset voi siirtää taulumalliin.
--
-- Periaatteet:
-- * version toimii optimistisena lukkona: tallennus onnistuu vain, jos tallentaja tuntee viimeisimmän version.
--   Näin kaksi välilehteä tai laitetta ei ylikirjoita toistensa työtä huomaamatta.
-- * Jokainen tallennus kopioidaan project_document_revision-tauluun, jota ei muokata eikä poisteta.
--   Siitä saa palautettua minkä tahansa aiemman version ("tallennus, joka ei koskaan hävitä työtä").
-- * Organisaatioiden eristys rivitason suojauksella kuten 0001.

BEGIN;

CREATE TABLE project_document (
  id                uuid PRIMARY KEY,
  organization_id   uuid NOT NULL REFERENCES organization(id),
  version           integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at        timestamptz NOT NULL DEFAULT now(),
  created_by        uuid,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  updated_by        uuid,
  deleted_at        timestamptz,
  name              text NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  schema_version    integer NOT NULL CHECK (schema_version >= 1),
  data              jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object')
);
CREATE INDEX project_document_org_idx ON project_document (organization_id, updated_at DESC) WHERE deleted_at IS NULL;

CREATE TABLE project_document_revision (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id   uuid NOT NULL REFERENCES organization(id),
  document_id       uuid NOT NULL REFERENCES project_document(id),
  version           integer NOT NULL CHECK (version >= 1),
  saved_at          timestamptz NOT NULL DEFAULT now(),
  saved_by          uuid,
  reason            text NOT NULL DEFAULT 'save' CHECK (reason IN ('save', 'restore', 'import')),
  name              text NOT NULL,
  schema_version    integer NOT NULL,
  data              jsonb NOT NULL,
  UNIQUE (document_id, version)
);

-- Versiohistoriaa ei muokata eikä poisteta sovelluksesta.
CREATE FUNCTION project_document_revision_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'project_document_revision on vain lisättävissä';
END $$;
CREATE TRIGGER project_document_revision_no_change BEFORE UPDATE OR DELETE ON project_document_revision
  FOR EACH ROW EXECUTE FUNCTION project_document_revision_immutable();

-- Tallennus yhtenä transaktiona: tarkistaa version, kasvattaa sitä ja kirjoittaa version historiaan.
-- Uusi dokumentti luodaan antamalla p_expected_version = 0.
-- Ristiriidassa nostetaan virhe 'version_conflict' (SQLSTATE PT409), jonka sovellus muuttaa vastaukseksi 409.
-- Funktio ajetaan kutsujan oikeuksilla, joten rivitason suojaus rajaa sen kutsujan organisaatioon.
CREATE FUNCTION save_project_document(
  p_id uuid, p_expected_version integer, p_name text, p_schema_version integer, p_data jsonb, p_user uuid
) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE
  v_org uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_current integer;
  v_new integer;
BEGIN
  IF v_org IS NULL THEN
    RAISE EXCEPTION 'organisaatiota ei ole asetettu' USING ERRCODE = 'PT401';
  END IF;

  IF p_expected_version = 0 THEN
    INSERT INTO project_document (id, organization_id, name, schema_version, data, created_by, updated_by)
    VALUES (p_id, v_org, p_name, p_schema_version, p_data, p_user, p_user);
    v_new := 1;
  ELSE
    SELECT version INTO v_current FROM project_document
      WHERE id = p_id AND deleted_at IS NULL FOR UPDATE;
    IF v_current IS NULL THEN
      RAISE EXCEPTION 'projektia ei löydy' USING ERRCODE = 'PT404';
    END IF;
    IF v_current <> p_expected_version THEN
      RAISE EXCEPTION 'version_conflict: palvelimella on versio %, tallentaja tunsi version %', v_current, p_expected_version USING ERRCODE = 'PT409';
    END IF;
    v_new := v_current + 1;
    UPDATE project_document
      SET version = v_new, name = p_name, schema_version = p_schema_version, data = p_data,
          updated_at = now(), updated_by = p_user
      WHERE id = p_id;
  END IF;

  INSERT INTO project_document_revision (organization_id, document_id, version, saved_by, name, schema_version, data)
  VALUES (v_org, p_id, v_new, p_user, p_name, p_schema_version, p_data);
  RETURN v_new;
END $$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['project_document', 'project_document_revision'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format(
      'CREATE POLICY %I ON %I USING (organization_id = nullif(current_setting(''app.organization_id'', true), '''')::uuid) WITH CHECK (organization_id = nullif(current_setting(''app.organization_id'', true), '''')::uuid)',
      t || '_org_isolation', t);
  END LOOP;
END $$;

INSERT INTO schema_migration (version) VALUES ('0002_project_document');

COMMIT;

-- Projektidokumentin testit. Ajetaan migraatioiden 0001 ja 0002 jälkeen:
--   psql -v ON_ERROR_STOP=1 -f db/tests/0002_project_document.test.sql

\set ON_ERROR_STOP 1
BEGIN;

CREATE ROLE app_test2 NOLOGIN;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_test2;

INSERT INTO organization (id, organization_id, name) VALUES
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c1', 'Rakennus C'),
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000d1', 'Rakennus D');

CREATE FUNCTION pg_temp.expect_error(stmt text, code text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE stmt;
  EXCEPTION WHEN others THEN
    IF code IS NOT NULL AND SQLSTATE <> code THEN RAISE EXCEPTION 'Väärä virhekoodi % (odotettu %): %', SQLSTATE, code, what; END IF;
    RETURN;
  END;
  RAISE EXCEPTION 'Odotettu virhe puuttui: %', what;
END $$;

SET LOCAL ROLE app_test2;

-- Ilman organisaatiota ei tallenneta
SELECT pg_temp.expect_error($$SELECT save_project_document('00000000-0000-0000-0000-00000000c0c1', 0, 'X', 1, '{}', NULL)$$, 'PT401', 'tallennus ilman organisaatiota');

SET LOCAL app.organization_id = '00000000-0000-0000-0000-0000000000c1';

-- Luonti, päivitys ja versionumerot
DO $$
DECLARE v integer;
BEGIN
  v := save_project_document('00000000-0000-0000-0000-00000000c0c1', 0, 'Kohde C', 1, '{"lines":[]}', NULL);
  IF v <> 1 THEN RAISE EXCEPTION 'luonnin versio % <> 1', v; END IF;
  v := save_project_document('00000000-0000-0000-0000-00000000c0c1', 1, 'Kohde C', 1, '{"lines":[1]}', NULL);
  IF v <> 2 THEN RAISE EXCEPTION 'päivityksen versio % <> 2', v; END IF;
END $$;

-- Vanhalla versiolla tallennus hylätään ja data säilyy ennallaan
SELECT pg_temp.expect_error($$SELECT save_project_document('00000000-0000-0000-0000-00000000c0c1', 1, 'Kohde C', 1, '{"lines":[999]}', NULL)$$, 'PT409', 'ylikirjoitus vanhalla versiolla');
SELECT pg_temp.expect_error($$SELECT save_project_document('00000000-0000-0000-0000-00000000c0c9', 3, 'X', 1, '{}', NULL)$$, 'PT404', 'olematon projekti');
DO $$
BEGIN
  IF (SELECT data->'lines' FROM project_document WHERE id = '00000000-0000-0000-0000-00000000c0c1') <> '[1]'::jsonb THEN RAISE EXCEPTION 'ristiriita muutti dataa'; END IF;
  IF (SELECT count(*) FROM project_document_revision WHERE document_id = '00000000-0000-0000-0000-00000000c0c1') <> 2 THEN RAISE EXCEPTION 'historiassa pitäisi olla 2 versiota'; END IF;
END $$;

-- Historiaa ei voi muokata eikä poistaa
SELECT pg_temp.expect_error($$UPDATE project_document_revision SET name = 'Muutettu'$$, NULL, 'historian muokkaus');
SELECT pg_temp.expect_error($$DELETE FROM project_document_revision$$, NULL, 'historian poisto');

-- Rajoitteet: data on olio, nimi ei tyhjä
SELECT pg_temp.expect_error($$SELECT save_project_document(gen_random_uuid(), 0, 'X', 1, '[1,2]', NULL)$$, '23514', 'data ei olio');
SELECT pg_temp.expect_error($$SELECT save_project_document(gen_random_uuid(), 0, '', 1, '{}', NULL)$$, '23514', 'tyhjä nimi');

-- Organisaatioeristys
SET LOCAL app.organization_id = '00000000-0000-0000-0000-0000000000d1';
DO $$
BEGIN
  IF (SELECT count(*) FROM project_document) <> 0 THEN RAISE EXCEPTION 'D näkee C:n projektit'; END IF;
  IF (SELECT count(*) FROM project_document_revision) <> 0 THEN RAISE EXCEPTION 'D näkee C:n historian'; END IF;
END $$;
SELECT pg_temp.expect_error($$SELECT save_project_document('00000000-0000-0000-0000-00000000c0c1', 2, 'Kaappaus', 1, '{}', NULL)$$, 'PT404', 'D tallentaa C:n projektin päälle');

RESET ROLE;
\echo 'Projektidokumentin tietokantatestit OK'
ROLLBACK;

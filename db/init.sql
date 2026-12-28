CREATE TABLE IF NOT EXISTS libros (
  id        SERIAL PRIMARY KEY,
  titulo    VARCHAR(150) NOT NULL,
  autor     VARCHAR(100) NOT NULL,
  anio      INTEGER      NOT NULL CHECK (anio BETWEEN 1 AND 2100),
  creado_en TIMESTAMPTZ  NOT NULL DEFAULT now()
);

INSERT INTO libros (titulo, autor, anio) VALUES
  ('Cien años de soledad', 'Gabriel García Márquez', 1967),
  ('Don Quijote de la Mancha', 'Miguel de Cervantes', 1605);

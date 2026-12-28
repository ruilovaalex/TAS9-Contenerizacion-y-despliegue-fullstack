import { Router } from 'express';
import { pool } from './db';

export const libros = Router();

function leerLibro(body: unknown) {
  const { titulo, autor, anio } = (body ?? {}) as Record<string, unknown>;
  if (typeof titulo !== 'string' || !titulo.trim() || titulo.length > 150) return null;
  if (typeof autor !== 'string' || !autor.trim() || autor.length > 100) return null;
  if (!Number.isInteger(anio) || (anio as number) < 1 || (anio as number) > 2100) return null;
  return [titulo.trim(), autor.trim(), anio];
}

libros.param('id', (_req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) return res.status(400).json({ error: 'id no válido' });
  next();
});

const DATOS_INVALIDOS = { error: 'Se requiere titulo, autor y anio (entero entre 1 y 2100)' };
const NO_EXISTE = { error: 'Libro no encontrado' };

libros.get('/', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM libros ORDER BY id');
  res.json(rows);
});

libros.get('/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM libros WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json(NO_EXISTE);
  res.json(rows[0]);
});

libros.post('/', async (req, res) => {
  const datos = leerLibro(req.body);
  if (!datos) return res.status(400).json(DATOS_INVALIDOS);
  const { rows } = await pool.query(
    'INSERT INTO libros (titulo, autor, anio) VALUES ($1, $2, $3) RETURNING *',
    datos,
  );
  res.status(201).json(rows[0]);
});

libros.put('/:id', async (req, res) => {
  const datos = leerLibro(req.body);
  if (!datos) return res.status(400).json(DATOS_INVALIDOS);
  const { rows } = await pool.query(
    'UPDATE libros SET titulo = $1, autor = $2, anio = $3 WHERE id = $4 RETURNING *',
    [...datos, req.params.id],
  );
  if (!rows[0]) return res.status(404).json(NO_EXISTE);
  res.json(rows[0]);
});

libros.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM libros WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json(NO_EXISTE);
  res.sendStatus(204);
});

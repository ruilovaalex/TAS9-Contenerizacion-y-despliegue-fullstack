#!/bin/sh
# Prueba el CRUD completo pasando por el frontend (Nginx) hacia el backend
API=${API:-http://localhost:8080/api}
req() { echo "\$ $1 $2 $3"; curl -s -w '  [HTTP %{http_code}]\n' -X "$1" "$API$2" -H 'Content-Type: application/json' ${3:+--data-binary "$3"}; }
req GET /health
req GET /libros
req POST /libros '{"titulo":"La ciudad y los perros","autor":"Mario Vargas Llosa","anio":1962}'
req GET /libros/3
req PUT /libros/3 '{"titulo":"La ciudad y los perros","autor":"Mario Vargas Llosa","anio":1963}'
req DELETE /libros/2
req GET /libros/2
req POST /libros '{"titulo":"","anio":-1}'
req GET /libros

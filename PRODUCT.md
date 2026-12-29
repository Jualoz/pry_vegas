# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tres públicos con el mismo peso, todos cerca del barrio San Francisco, Bucaramanga:

- Estudiantes que buscan almuerzo barato y resuelto entre semana.
- Vecinos del barrio que comen en el local o piden a domicilio.
- Trabajadores y oficinas que almuerzan entre semana, a veces en grupo.

## Product Purpose

Landing de Restaurante Las Vegas, un restaurante de almuerzos caseros. Su objetivo principal es **vender los planes** (semanal, estudiantil y estudiantil plus). El pedido suelto por WhatsApp y la visita al local son secundarios. Todo contacto se cierra por WhatsApp.

## Positioning

Almuerzo casero completo desde $8.000, con planes que dejan resuelto el almuerzo de la semana o del mes, y un menú que el restaurante actualiza cada mañana.

## Operating Context

- El restaurante marca cada mañana en el panel (`/admin`) qué platos hay ese día.
- Atiende de lunes a sábado de 7:00 a.m. a 3:00 p.m.; domingos y festivos de 8:00 a.m. a 3:00 p.m.
- Domicilio gratis en San Francisco; fuera del barrio se cobra según la distancia.
- Pagos: efectivo, Nequi, Daviplata y transferencia Bre-B.

## Capabilities and Constraints

- Sitio estático (HTML, CSS y JS sin compilación) en Firebase Hosting; contenido editable en Firestore, documento `site/content`.
- El esquema de `public/js/default-content.js` lo comparte el panel: la landing debe seguir leyéndolo sin romperlo.
- Cada almuerzo incluye: arroz, ensalada, guiso o grano, sopa del día, limonada y carbohidrato del día.
- Planes: Semanal $40.000 (5 almuerzos, uno especial); Estudiantil $160.000 al mes (lunes a viernes, un especial por semana); Estudiantil Plus $230.000 al mes (lunes a domingo, un especial por semana).
- Platos sueltos: corrientes $8.000 a $9.000, especiales $10.000.
- Grupos de 10 o más: 10% de descuento.

## Brand Commitments

- Nombre: Restaurante Las Vegas. Lema en uso: "Sabor casero que te hace volver".
- Logo existente: `public/assets/logo.png`.
- Idioma: español de Colombia, trato de "tú".

## Evidence on Hand

- Confirmado por el dueño: 5.0 en Google y más de 5 años de servicio.
- No hay fotos propias de los platos ni del local. No usar fotos de stock como si fueran del restaurante.
- No hay reseñas con nombre ni texto. No inventarlas.

## Product Principles

- Los planes van primero; el menú de hoy es la prueba de que valen la pena.
- Solo se muestra lo que es cierto hoy: platos, precios, horario.
- Lo importante se entiende en la primera pantalla del celular.
- Pedir por WhatsApp debe salir con el mensaje completo, sin preguntas de ida y vuelta.

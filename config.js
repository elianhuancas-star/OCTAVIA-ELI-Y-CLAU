/* Octavia · conexión con Supabase
   Copia estos dos datos de Supabase → Project Settings → API:
   · Project URL  → url
   · anon public  → anonKey   (es pública: los datos los protegen las reglas RLS de supabase/schema.sql)
   Mientras diga TU_..., Octavia funciona en modo local (datos solo en ese navegador). */
window.OCTAVIA_SUPABASE = {
  url: 'https://soeplzwgznwhzixswjsj.supabase.co',
  anonKey: 'sb_publishable_o7fUwSRQG6GIvOC3n_zITQ_JAd61rnM',
  // 'cuenta': nombre, correo y contraseña; la profesora aprueba cada cuenta (recomendado).
  // 'libre': el alumno entra solo con su nombre (cuenta anónima en su celular).
  // 'correo': entra con un código que llega a su Gmail.
  acceso: 'cuenta'
};
/* Google Drive: descarga automática de la partitura al pegar el enlace en la Ficha de la obra.
   Clave de API de Google Cloud con «Google Drive API» activada, restringida a los sitios de Octavia
   (https://octavia-eli-y-clau.vercel.app/* y https://localhost/* para el APK).
   Vacía: Octavia avisa y deja subir el PDF a mano. */
window.OCTAVIA_GOOGLE = {
  apiKey: ''
};

# Intranet HidroVen Lara

Portal corporativo desarrollado con Node.js, Express, EJS y MySQL. Incluye autenticacion, recuperacion de contrasena, gestion de usuarios y departamentos, directorio, carrusel, enlaces, Cloudinary y notificaciones por SMTP.

## Requisitos

- Node.js 18 o superior
- MySQL 8
- Cuenta de Cloudinary
- Cuenta o servidor SMTP

## Instalacion local

1. Instale las dependencias:

   ```powershell
   npm ci
   ```

2. Cree el archivo de entorno:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Configure `.env` con las credenciales reales de MySQL, sesiones, SMTP y Cloudinary.

4. Cree la base de datos y cargue el esquema con los datos reales:

   ```powershell
   mysql -u root -p < database/schema.sql
   ```

5. Inicie la aplicacion:

   ```powershell
   npm start
   ```

La aplicacion queda disponible en `http://localhost:3000`.

## Variables de entorno

Consulte `.env.example` para el listado completo. En produccion deben cambiarse obligatoriamente:

- `SESSION_SECRET`: cadena aleatoria larga
- `COOKIE_SECURE=true` con HTTPS
- `TRUST_PROXY=true` si existe Nginx, Apache o balanceador
- credenciales reales de MySQL, SMTP y Cloudinary

No registre el archivo `.env` en Git.

## Pruebas

```powershell
npm test
```

La prueba de humo inicia la aplicacion temporalmente y verifica que `/login` responda correctamente.

## Despliegue con Docker

1. Configure `.env`.
2. Inicie los servicios:

   ```powershell
   docker compose up -d --build
   ```

El puerto web predeterminado es `3000`. MySQL usa el puerto local `3307`.

Las contrasenas predeterminadas de ejemplo y los secretos no deben reutilizarse en produccion.

## Despliegue con PM2

```powershell
npm ci --omit=dev
npm install -g pm2
npm run pm2:start
pm2 save
```

Se recomienda colocar Nginx o otro proxy inverso delante y habilitar HTTPS.

# Taller Mecánico

Aplicación web para gestionar los clientes de un taller. Permite buscar por nombre, apellidos, correo, teléfono o identificador, y editar los datos desde la misma pantalla. Solo los administradores pueden eliminar clientes.

El servidor utiliza **Java 21, Spring Boot, Spring Security y MySQL**. La interfaz está hecha con **HTML, CSS y JavaScript** y se comunica con la API mediante `fetch`. Spring Boot sirve tanto las páginas como la API.

## Puesta en marcha

Necesitas un JDK 21 y un servidor MySQL 8 en ejecución. El repositorio incluye Maven Wrapper. La primera ejecución necesita conexión a internet para descargar Maven y las dependencias.

### 1. Preparar la base de datos

Abre [database/schema.sql](database/schema.sql) en MySQL Workbench y ejecútalo con una cuenta que pueda crear la base de datos y las tablas. El script crea `taller_mecanico`, `usuarios` y `clientes` si faltan. No incluye cuentas de prueba ni datos de clientes.

La aplicación se conecta a `localhost:3306`. Usa un usuario de MySQL con permisos de lectura, inserción, actualización y borrado en esta base de datos.

### 2. Configurar la conexión

Define estas variables de entorno en el proceso que ejecutará la aplicación o las pruebas.

| Variable | Valor |
|---|---|
| `DB_USERNAME` | Usuario de MySQL |
| `DB_PASSWORD` | Contraseña de ese usuario |

Si MySQL está en otro servidor o puerto, puedes definir `SPRING_DATASOURCE_URL` con la URL JDBC correspondiente. Mantén las contraseñas fuera del repositorio.

### 3. Arrancar la aplicación

Desde la carpeta del proyecto, ejecuta el comando de tu sistema.

| Sistema | Comando |
|---|---|
| Windows PowerShell | `.\mvnw.cmd spring-boot:run` |
| Linux o macOS | `./mvnw spring-boot:run` |

En IntelliJ IDEA, abre el [pom.xml](pom.xml) como proyecto Maven, selecciona el JDK 21 y configura las variables en **Run → Edit Configurations → Environment variables**. Ejecuta `TallerMecanicoApplication`.

### 4. Iniciar sesión

Abre [http://localhost:8081/](http://localhost:8081/). Si es la primera vez, pulsa **Registrarse**, crea una cuenta y entra con el correo y la contraseña que acabas de elegir. Las credenciales de MySQL se usan únicamente para la conexión del servidor.

## Permisos

| Operación | Empleado | Administrador |
|---|---|---|
| Consultar y buscar clientes | Sí | Sí |
| Crear y editar clientes | Sí | Sí |
| Eliminar clientes | No | Sí |

Las cuentas nuevas reciben el rol `EMPLEADO`. Para probar el rol `ADMIN` en desarrollo, registra una cuenta de prueba y revisa su correo antes de actualizarla en MySQL. Sustituye el correo de ejemplo por el de esa cuenta.

```sql
UPDATE taller_mecanico.usuarios
SET rol = 'ADMIN'
WHERE email = 'admin@example.com';
```

Cierra la sesión y vuelve a entrar para que se apliquen los permisos.

> El registro de empleados es público en esta versión educativa. Antes de utilizar datos reales, restringe la creación de cuentas al personal autorizado.

## API

| Método | Ruta | Función |
|---|---|---|
| GET | `/csrf` | Obtener el token CSRF de la sesión |
| POST | `/api/usuarios/registro` | Registrar una cuenta |
| POST | `/login` | Iniciar sesión con el correo en `username` y la contraseña en `password` |
| GET | `/api/usuarios/me` | Consultar el correo y los permisos del usuario actual |
| GET | `/api/clientes` | Listar clientes |
| GET | `/api/clientes/{id}` | Consultar un cliente |
| POST | `/api/clientes` | Crear un cliente |
| PUT | `/api/clientes/{id}` | Actualizar un cliente |
| DELETE | `/api/clientes/{id}` | Eliminar un cliente como administrador |
| POST | `/logout` | Cerrar sesión |

Para probar la API manualmente, conserva la cookie de sesión y solicita `GET /csrf`. En las peticiones de escritura envía el valor de `token` en la cabecera indicada por `headerName`. Vuelve a solicitar el token después de iniciar sesión. El registro y las operaciones de clientes con cuerpo usan JSON. El inicio de sesión usa un formulario `application/x-www-form-urlencoded`.

## Pruebas

Ejecuta `.\mvnw.cmd test` en Windows o `./mvnw test` en Linux y macOS. La prueba `contextLoads` comprueba que Spring pueda iniciar el contexto con la conexión a MySQL configurada. Si ejecutas las pruebas desde Maven en IntelliJ, configura también las variables en **Maven → Runner**.

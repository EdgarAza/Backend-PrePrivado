-- Ejecutar manualmente en MySQL.
-- Contraseña: Charly2000
-- Hash generado con el mismo esquema scrypt que valida NestJS.
INSERT INTO preprivado.usuarios (nombre, correo, password, estado)
VALUES (
  'Edgar',
  'edgar@gmail.com',
  'scrypt$aad0c2e7bf53b0fcb2aaa2ebe0aadf4b$08960e165fbfbf97e4010799f787a0ecdf3f5eafe57e0df43eed7a06962315b214b4aac196deab0d107a1e3ca59590c7e23303bcf312a13be60f1bb9b71acbe1',
  'ACTIVO'
);

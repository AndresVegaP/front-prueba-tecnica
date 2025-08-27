# Dockerfile para el frontend - Aplicación de gestión de tareas
FROM nginx:alpine

# Copiar archivos del frontend
COPY . /usr/share/nginx/html/

# Copiar configuración de Nginx
COPY docker/nginx.conf /etc/nginx/nginx.conf

# Exponer puerto 80
EXPOSE 80

# Comando por defecto
CMD ["nginx", "-g", "daemon off;"]

# Usamos una versión ligera de Node.js
FROM node:18-alpine

# Creamos la carpeta de trabajo dentro del contenedor
WORKDIR /app

# Copiamos los archivos de dependencias primero (para optimizar caché)
COPY package*.json ./

# Instalamos las dependencias
RUN npm install

# Copiamos todo el resto del código (tu MVC)
COPY . .

# Exponemos el puerto que usa tu server.js
EXPOSE 3001

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
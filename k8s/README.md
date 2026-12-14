# Peluchín en Kubernetes local

Estos manifiestos están preparados para Kubernetes de Docker Desktop usando el aprovisionador `kubeadm`. El clúster debe estar activo y `kubectl` debe apuntar al contexto `docker-desktop`.

PostgreSQL usa un PVC separado del volumen de Docker Compose. Los datos de QA de Compose no se copian ni se modifican.

## 1. Crear el namespace y los secretos

Ejecuta desde la raíz del proyecto:

```powershell
kubectl config use-context docker-desktop
kubectl apply -f .\k8s\namespace.yaml
.\k8s\create-secrets.ps1
kubectl apply -f .\k8s\configmap.yaml
```

El script obtiene las credenciales de PostgreSQL, `JWT_SECRET` y `RECAPTCHA_SECRET_KEY` desde `backend\.env`, adapta `DATABASE_URL` al servicio `peluchin-postgres` y crea el Secret directamente con `kubectl`. No escribe los valores secretos en archivos ni los imprime. Mantén `backend\.env` fuera del control de versiones.

## 2. Construir las imágenes locales

Las imágenes se usan directamente desde Docker Desktop; no se publican en Docker Hub ni en un registro remoto. La URL del API se incorpora al frontend porque las llamadas se hacen desde el navegador:

```powershell
docker build --target runtime -t peluchin-api:local .\backend
docker build --target builder -t peluchin-backend-migrate:local .\backend
docker build --build-arg VITE_API_URL=http://localhost:30001/api -t peluchin-frontend:local .\frontend
```

El `VITE_RECAPTCHA_SITE_KEY` del frontend debe estar configurado en `frontend\.env`. La clave debe permitir el dominio `localhost`.

## 3. Iniciar PostgreSQL y aplicar migraciones

```powershell
kubectl apply -f .\k8s\postgres.yaml
kubectl rollout status statefulset/peluchin-postgres -n peluchin --timeout=180s
kubectl delete job peluchin-migrate -n peluchin --ignore-not-found
kubectl apply -f .\k8s\migrate-job.yaml
kubectl wait --for=condition=complete job/peluchin-migrate -n peluchin --timeout=180s
```

Elimina el Job anterior antes de volver a ejecutar migraciones; Kubernetes no permite modificar la plantilla de un Job ya creado.

## 4. Iniciar API y frontend

```powershell
kubectl apply -f .\k8s\api.yaml
kubectl rollout status deployment/peluchin-api -n peluchin --timeout=180s
kubectl apply -f .\k8s\frontend.yaml
kubectl rollout status deployment/peluchin-frontend -n peluchin --timeout=180s
kubectl get pods,services -n peluchin
```

Verifica las direcciones:

- Frontend: `http://localhost:30080`
- API health: `http://localhost:30001/api/health`
- Swagger: `http://localhost:30001/api/docs`

El backend queda en modo `development` para que la recuperación de contraseña siga registrándose en los logs cuando SMTP no está configurado. No uses esta configuración como despliegue de producción.

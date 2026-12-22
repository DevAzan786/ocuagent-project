# OcuAgent

**A multi-component ocular-care platform for staff workflows, patient access, and retinal-image analysis.**

OcuAgent combines a staff-facing web portal, a FastAPI backend, and a native Android patient companion. The backend supports assisted clinical workflows and retinal inference when a separately provisioned model artifact is available.

> [!IMPORTANT]
> OcuAgent is a software project, not a medical device or a substitute for professional clinical judgment. It has not been validated or approved for diagnosis, treatment, or clinical deployment. Use synthetic data for development and testing.

## ✨ Project highlights

- 🖥️ **Staff web portal** for authenticated clinical workflows.
- 📱 **Android patient companion** for patient-scoped reports, report history, PDFs, appointments, and OTP-based access.
- ⚙️ **FastAPI backend** with API authentication, database migrations, health/readiness endpoints, and configurable language-model providers.
- 🤖 **Assisted workflows** for intake summaries, case preparation, and patient report explanations.
- 👁️ **Retinal-image inference** through a separately configured model artifact; model weights and training datasets are not included in this repository.
- 🔐 **Security-focused configuration**, including fail-closed production settings and explicit handling of credentials outside source control.

## 🧱 Architecture

| Component | Location | Main technologies |
|---|---|---|
| Web portal | [`frontend/`](frontend/) | React, TypeScript, Vite |
| API and services | [`backend/`](backend/) | Python, FastAPI, SQLAlchemy, Alembic |
| Patient companion | [`ocuagent-app/`](ocuagent-app/) | Kotlin, Jetpack Compose |
| Model training | [`Modeling/`](Modeling/) | Jupyter notebook and Python tooling |

## 🚀 Local development

### Prerequisites

- Node.js and npm
- Python 3.11 or newer and [uv](https://docs.astral.sh/uv/)
- JDK 17 and Android SDK for Android builds

### Web portal and API

1. Install the JavaScript dependencies from the project root:

   ```powershell
   npm ci
   ```

2. Create a local backend environment file. Do not commit the resulting `.env`:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

3. Configure the local backend settings, then start the API and web client in separate terminals:

   ```powershell
   npm run backend:dev
   ```

   ```powershell
   npm run dev
   ```

See [`backend/README.md`](backend/README.md) for provider configuration, database migrations, deployment considerations, and privacy guidance.

### Android patient companion

The Android project requires JDK 17 and Android SDK 36.1. From `ocuagent-app/`, run:

```powershell
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug
```

See [`ocuagent-app/README.md`](ocuagent-app/README.md) for emulator settings and release-build requirements.

## 🧪 Validation

Run the available frontend and backend checks from the project root:

```powershell
npm run build
npm run lint
npm run backend:test
npm run backend:lint
```

## 🔒 Data, model artifacts, and secrets

- The repository intentionally excludes the `docs/` folder, local training datasets, generated evaluation outputs, model checkpoints, caches, and exported model weights.
- Provide any required datasets or model artifact through an approved local or deployment source; verify model provenance and integrity before use.
- Keep API keys, database credentials, signing keys, keystores, and real patient information out of Git. Use the supplied `.env.example` files as configuration templates.
- Hosted language-model providers may receive workflow text. Confirm institutional approval and provider data controls before sending any clinical information; use synthetic data for initial testing.

## 📌 Project status

OcuAgent is an actively developed project and is **not ready for clinical production use**. Provider and SMS evaluation, an accepted retinal model and reviewed rules, PostgreSQL operational testing, and Android device acceptance remain release prerequisites. Deployment also requires institution-specific security, privacy, monitoring, backup, and operational review.

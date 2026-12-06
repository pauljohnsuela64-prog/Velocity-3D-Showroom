# VELOCITY

VELOCITY is a premium single-vehicle showroom for CarConcept. Follow the cinematic reveal and scroll story, inspect the bodywork, choose a paint and finish, and export a credited studio photograph.

**VELOCITY v1.0.0 is live.** CarConcept remains the sole showroom vehicle. The prior [collection research](docs/replacement-research.md) is archived.

[Open VELOCITY](https://velocity-3d-showroom.vercel.app/) · [GitHub release](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/releases/tag/v1.0.0) · [Final verification and rollback record](docs/release.md#published-release). All 14 roadmap phases are complete.

## Run locally

Use Node 24.17.0 (see `.node-version`) and npm. Run `npm ci` to install the exact dependency tree from the lockfile, then run `npm run dev` and open the address Vite prints.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts a local preview of the production build. For local acceptance, follow the [Phase 13 checklist](docs/testing.md#phase-13-manual-acceptance). The [release notes and runbook](docs/release.md) cover hosting eligibility, the production origin, post-deployment verification and rollback.

| To understand | Read |
| --- | --- |
| Audience, experience and priorities | [Project vision](docs/vision.md) |
| Delivery order and phase outcomes | [Roadmap](docs/roadmap.md) |
| Current evidence and pending decisions | [Progress](docs/progress.md) |
| Color, type, layout and controls | [Design system](docs/design-system.md) |
| Camera movement and scroll behavior | [Animation guidelines](docs/animation.md) |
| Planned stack and ownership | [Architecture](docs/architecture.md) |
| Permissions and credits | [Asset licenses](docs/asset-licenses.md) |
| Verification and acceptance | [Testing](docs/testing.md) |

Contributors start with [AGENTS.md](AGENTS.md). The repository includes an [MIT license](LICENSE). Record third-party asset terms individually before use.

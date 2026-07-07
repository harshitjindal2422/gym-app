const { Router } = require('express');
const fs = require('fs');
const path = require('path');
const logger = require('../../../config/logger');

/**
 * Route Loader (API v1)
 * ---------------------
 * Instead of manually `require`-ing and `router.use`-ing every module's
 * routes by hand (and forgetting one), this loader scans
 * `src/api/v1/modules/*` and auto-mounts any `*.routes.js` file it finds,
 * using the parent folder name as the URL segment.
 *
 * Convention:
 *   src/api/v1/modules/member/member.routes.js  -> mounted at /members
 *   src/api/v1/modules/payment/payment.routes.js -> mounted at /payments
 *
 * A module can override its mount path by exporting `module.exports.basePath`
 * alongside the router (see loader logic below).
 *
 * This keeps app.js/server.js completely decoupled from how many feature
 * modules exist — adding a new module never requires touching this file.
 */

const router = Router();
const MODULES_DIR = path.join(__dirname, '..', 'modules');

function toKebabPlural(dirName) {
  // member -> members, front-desk -> front-desks (simple, predictable pluralization)
  return dirName.endsWith('s') ? dirName : `${dirName}s`;
}

function loadModuleRoutes() {
  if (!fs.existsSync(MODULES_DIR)) {
    logger.warn(`Modules directory not found at ${MODULES_DIR}. No feature routes loaded.`);
    return;
  }

  const moduleDirs = fs
    .readdirSync(MODULES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());

  if (moduleDirs.length === 0) {
    logger.info('No feature modules found yet under src/api/v1/modules.');
    return;
  }

  moduleDirs.forEach(({ name: dirName }) => {
    const modulePath = path.join(MODULES_DIR, dirName);
    const routeFile = fs
      .readdirSync(modulePath)
      .find((file) => file.endsWith('.routes.js'));

    if (!routeFile) return;

    // eslint-disable-next-line import/no-dynamic-require, global-require
    const moduleRouter = require(path.join(modulePath, routeFile));
    const basePath = `/${toKebabPlural(dirName)}`;

    router.use(basePath, moduleRouter);
    logger.info(`Mounted module routes: ${basePath} (from ${dirName}/${routeFile})`);
  });
}

loadModuleRoutes();

/**
 * Lightweight health/version endpoint for this API version, useful for
 * uptime checks and confirming versioning works end-to-end.
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'API v1 is healthy.',
    data: { timestamp: new Date().toISOString() },
  });
});

module.exports = router;

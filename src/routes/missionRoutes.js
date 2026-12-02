const express = require('express');
const router = express.Router();
const {
  createMission,
  launchScenario,
  getMissions,
  getMissionById,
  streamMission,
  hitlAction,
  createMissionSchema,
  hitlDecisionSchema
} = require('../controllers/missionController');
const { validateBody } = require('../middleware/validate');
const { optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, getMissions);
router.post('/', optionalAuth, validateBody(createMissionSchema), createMission);
router.post('/scenarios/:scenarioId', optionalAuth, launchScenario);
router.get('/:id', optionalAuth, getMissionById);
router.get('/:id/stream', streamMission);
router.post('/:id/hitl-action', optionalAuth, validateBody(hitlDecisionSchema), hitlAction);

module.exports = router;

import { Router } from 'express';
import {
  addIncidentNote,
  createIncident,
  deleteIncident,
  getIncidentById,
  getIncidents,
  updateIncident,
} from '../controllers/incidentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  addNoteSchema,
  createIncidentSchema,
  listIncidentsQuerySchema,
  updateIncidentSchema,
} from '../validators/incidentValidator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(validateRequest(listIncidentsQuerySchema, 'query'), getIncidents)
  .post(validateRequest(createIncidentSchema), createIncident);

router
  .route('/:id')
  .get(getIncidentById)
  .patch(validateRequest(updateIncidentSchema), updateIncident)
  .delete(deleteIncident);

router.post('/:id/notes', validateRequest(addNoteSchema), addIncidentNote);

export default router;

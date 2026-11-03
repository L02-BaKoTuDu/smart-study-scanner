import { Router } from 'express';
import healthRoutes from './health.routes';
import subjectRoutes from './subjects.routes';
import slideRoutes from './slides.routes';
import searchRoutes from './search.routes';
import keywordRoutes from './keywords.routes';
import statsRoutes from './stats.routes';

const router = Router();

router.use(healthRoutes);
router.use(subjectRoutes);
router.use(slideRoutes);
router.use(searchRoutes);
router.use(keywordRoutes);
router.use(statsRoutes);

export default router;
